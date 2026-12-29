package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.CourtRequestDTO;
import com.sgt.quickcourt.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.NoSuchElementException;

@Service
public class CourtService {
    @Autowired
    CourtRepository courtRepository;
    @Autowired
    VenueRepository venueRepository;
    @Autowired
    UserRepository userRepository;

    public Long addCourt(String email, long venueId, CourtRequestDTO body) {
        validateCourt(body);
        Long ownerId = userRepository.findUserIdByEmail(email);
        venueRepository.findVenueDetail(venueId, ownerId)
                .orElseThrow(() -> new NoSuchElementException("Venue not found"));
        return courtRepository.insertCourt(venueId, body);
    }

    private void validateCourt(CourtRequestDTO body) {
        if (body.getCourtName() == null || body.getCourtName().isBlank())
            throw new IllegalArgumentException("Court name is required");
        if (body.getSportId() == null)
            throw new IllegalArgumentException("Please select a sport");
        if (body.getPricePerHour() == null || body.getPricePerHour().compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Price must be more than 0");
        if (body.getOpenTime() == null || body.getCloseTime() == null)
            throw new IllegalArgumentException("Opening and closing times are required");
        try {
            LocalTime open = LocalTime.parse(body.getOpenTime());
            LocalTime close = LocalTime.parse(body.getCloseTime());
            if (open.getMinute() != 0 || close.getMinute() != 0)
                throw new IllegalArgumentException("Use full hours, like 06:00");
            if (!close.isAfter(open))
                throw new IllegalArgumentException("Closing time must be after opening time");
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Times must look like 06:00");
        }
    }
    public void updateCourt(String email, long courtId, CourtRequestDTO body) {
        validateCourt(body);
        Long ownerId = userRepository.findUserIdByEmail(email);
        courtRepository.findCourtByOwner(courtId, ownerId)
                .orElseThrow(() -> new NoSuchElementException("Court not found"));

        if (courtRepository.countBookingsOutside(courtId, body.getOpenTime(), body.getCloseTime()) > 0)
            throw new IllegalStateException("An upcoming booking falls outside these hours");
        courtRepository.updateCourt(courtId, ownerId, body);
    }

    public void removeCourt(String email, long courtId) {
        Long ownerId = userRepository.findUserIdByEmail(email);
        courtRepository.findCourtByOwner(courtId, ownerId)
                .orElseThrow(() -> new NoSuchElementException("Court not found"));

        if (courtRepository.countUpcomingBookings(courtId) > 0)
            throw new IllegalStateException("This court has upcoming bookings");
        courtRepository.removeCourt(courtId, ownerId);
    }
}