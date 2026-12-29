package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.BookingRequestDTO;
import com.sgt.quickcourt.dto.BookingResponseDTO;
import com.sgt.quickcourt.dto.CourtResponseDTO;
import com.sgt.quickcourt.dto.OwnerBookingResponseDTO;
import com.sgt.quickcourt.repository.BookingRepository;
import com.sgt.quickcourt.repository.CourtRepository;
import com.sgt.quickcourt.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@Service
public class BookingService {
    @Autowired
    BookingRepository bookingRepository;
    @Autowired
    UserRepository userRepository;
    @Autowired
    CourtRepository courtRepository;

    public List<BookingResponseDTO> getMyBookings(String email, String status) {
        if (!status.equals("confirmed") && !status.equals("cancelled")) {
            throw new IllegalArgumentException("Status must be confirmed or cancelled");
        }
        Long userId = userRepository.findUserIdByEmail(email);
        return bookingRepository.findMyBookings(userId, status);
    }
    @Transactional
    public BigDecimal cancelBooking(String email, long reservationId) {
        Long userId = userRepository.findUserIdByEmail(email);
        int rows = bookingRepository.cancelBooking(reservationId, userId);
        if (rows == 0) {
            throw new IllegalStateException("This booking can't be cancelled");
        }
        return bookingRepository.refundPayment(reservationId);
    }
    public List<OwnerBookingResponseDTO> getOwnerBookings(String email, Long venueId, LocalDate date) {
        Long ownerId = userRepository.findUserIdByEmail(email);
        return bookingRepository.findBookingsForOwner(ownerId, venueId, date);
    }


    @Transactional
    public Map<String, Object> holdSlot(String email, BookingRequestDTO body) {
        if (body.getCourtId() == null || body.getDate() == null
                || body.getStartTime() == null || body.getEndTime() == null)
            throw new IllegalArgumentException("Court, date and time are required");

        CourtResponseDTO court = courtRepository.findBookableCourt(body.getCourtId())
                .orElseThrow(() -> new NoSuchElementException("Court not found"));

        LocalDate date;
        LocalTime start, end;
        try {
            date = LocalDate.parse(body.getDate());
            start = LocalTime.parse(body.getStartTime());
            end = LocalTime.parse(body.getEndTime());
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Use a date like 2027-01-05 and a time like 18:00");
        }

        if (start.getMinute() != 0 || end.getMinute() != 0 || !end.isAfter(start))
            throw new IllegalArgumentException("Choose a valid slot");
        if (start.isBefore(LocalTime.parse(court.getOpenTime())) || end.isAfter(LocalTime.parse(court.getCloseTime())))
            throw new IllegalArgumentException("The court is closed at that time");
        if (!date.atTime(start).isAfter(LocalDateTime.now(ZoneId.of("Asia/Kolkata"))))
            throw new IllegalArgumentException("This slot has already started");

        long hours = Duration.between(start, end).toHours();
        BigDecimal amount = court.getPricePerHour().multiply(BigDecimal.valueOf(hours));

        Long userId = userRepository.findUserIdByEmail(email);
        bookingRepository.releaseHolds(body.getCourtId(), userId);
        Long id = bookingRepository.insertHold(body.getCourtId(), userId, date.atTime(start), date.atTime(end), amount);
        return Map.of("reservationId", id, "amount", amount, "status", "pending", "holdSeconds", 300);
    }
    @Transactional
    public void payBooking(String email, long reservationId) {
        Long userId = userRepository.findUserIdByEmail(email);
        if (bookingRepository.confirmBooking(reservationId, userId) == 0)
            throw new IllegalStateException("Your hold has expired. Please choose the slot again.");
        bookingRepository.insertPayment(reservationId);
    }
}