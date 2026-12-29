package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.*;
import com.sgt.quickcourt.model.Reservation;
import com.sgt.quickcourt.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
public class SlotService {
    @Autowired
    SlotRepository slotRepository;
    @Autowired
    CourtRepository courtRepository;
    @Autowired
    VenueRepository venueRepository;
    @Autowired
    UserRepository userRepository;

    public List<CourtSlotsResponseDTO> getOwnerSlots(String email, long venueId, LocalDate date) {
        Long ownerId = userRepository.findUserIdByEmail(email);
        venueRepository.findVenueDetail(venueId, ownerId)
                .orElseThrow(() -> new NoSuchElementException("Venue not found"));
        return buildGrid(venueId, date);
    }

    // The player's booking page will use this too
    public List<CourtSlotsResponseDTO> buildGrid(long venueId, LocalDate date) {
        List<Reservation> reservations = slotRepository.findReservations(venueId, date);
        List<CourtSlotsResponseDTO> grid = new ArrayList<>();

        for (CourtResponseDTO court : courtRepository.findCourtsByVenue(venueId)) {
            List<SlotDTO> slots = new ArrayList<>();
            LocalTime close = LocalTime.parse(court.getCloseTime());

            for (LocalTime t = LocalTime.parse(court.getOpenTime()); t.isBefore(close); t = t.plusHours(1)) {
                slots.add(makeSlot(court.getCourtId(), date.atTime(t), reservations));
            }
            grid.add(new CourtSlotsResponseDTO(court.getCourtId(), court.getCourtName(), slots));
        }
        return grid;
    }

    private SlotDTO makeSlot(Long courtId, LocalDateTime start, List<Reservation> reservations) {
        LocalDateTime end = start.plusHours(1);
        String status = "available";
        Long blockId = null;

        for (Reservation r : reservations) {
            boolean overlaps = r.getStartAt().isBefore(end) && r.getEndAt().isAfter(start);
            if (r.getCourtId().equals(courtId) && overlaps) {
                if (r.getType().equals("block")) {
                    status = "blocked";
                    blockId = r.getReservationId();
                } else {
                    status = "booked";
                }
            }
        }
        return new SlotDTO(start.toLocalTime().toString(), end.toLocalTime().toString(), status, blockId);
    }
    @Transactional
    public Long blockSlot(String email, long courtId, BlockRequestDTO body) {
        if (body.getDate() == null || body.getStartTime() == null || body.getEndTime() == null)
            throw new IllegalArgumentException("Date, start time and end time are required");

        Long ownerId = userRepository.findUserIdByEmail(email);
        CourtResponseDTO court = courtRepository.findCourtByOwner(courtId, ownerId)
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

        if (start.getMinute() != 0 || end.getMinute() != 0)
            throw new IllegalArgumentException("Use full hours, like 18:00");
        if (!end.isAfter(start))
            throw new IllegalArgumentException("End time must be after start time");
        if (start.isBefore(LocalTime.parse(court.getOpenTime())) || end.isAfter(LocalTime.parse(court.getCloseTime())))
            throw new IllegalArgumentException("The court is closed at that time");
        if (date.atTime(start).isBefore(LocalDateTime.now(ZoneId.of("Asia/Kolkata"))))
            throw new IllegalArgumentException("You can't block a past slot");

        slotRepository.expireOldHolds(courtId);
        return slotRepository.insertBlock(courtId, ownerId, date.atTime(start), date.atTime(end), body.getReason());
    }

    public void unblockSlot(String email, long blockId) {
        Long ownerId = userRepository.findUserIdByEmail(email);
        if (slotRepository.removeBlock(blockId, ownerId) == 0)
            throw new NoSuchElementException("Block not found");
    }
    public List<CourtSlotsResponseDTO> getPlayerSlots(long venueId, LocalDate date) {
        venueRepository.findApprovedVenue(venueId)
                .orElseThrow(() -> new NoSuchElementException("This venue is not available"));

        List<CourtSlotsResponseDTO> grid = buildGrid(venueId, date);
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Kolkata"));

        for (CourtSlotsResponseDTO court : grid) {
            for (SlotDTO slot : court.getSlots()) {
                slot.setBlockId(null); // only the owner needs this
                LocalDateTime start = date.atTime(LocalTime.parse(slot.getStartTime()));
                if (slot.getStatus().equals("available") && !start.isAfter(now)) {
                    slot.setStatus("past");
                }
            }
        }
        return grid;
    }
}