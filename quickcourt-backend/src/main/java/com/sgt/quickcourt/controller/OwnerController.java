package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.dto.*;
import com.sgt.quickcourt.service.BookingService;
import com.sgt.quickcourt.service.CourtService;
import com.sgt.quickcourt.service.SlotService;
import com.sgt.quickcourt.service.VenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/owner")
public class OwnerController {
    @Autowired
    VenueService venueService;
    @Autowired
    CourtService courtService;
    @Autowired
    SlotService slotService;
    @Autowired
    BookingService bookingService;
    @Autowired
    com.sgt.quickcourt.service.StatsService statsService;

    @GetMapping("/venues")
    public ResponseEntity<List<VenueResponseDTO>> getMyVenues(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(venueService.getMyVenues(userDetails.getUsername()));
    }
    @GetMapping("/venues/{id}")
    public ResponseEntity<?> getVenueDetail(@AuthenticationPrincipal UserDetails userDetails,
                                            @PathVariable long id) {
        try {
            return ResponseEntity.ok(venueService.getVenueDetail(userDetails.getUsername(), id));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body( Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/venues/{id}/courts")
    public ResponseEntity<?> addCourt(@AuthenticationPrincipal UserDetails userDetails,
                                      @PathVariable long id,
                                      @RequestBody CourtRequestDTO body) {
        try {
            Long courtId = courtService.addCourt(userDetails.getUsername(), id, body);
            return ResponseEntity.status(201).body(Map.of("courtId", courtId));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DuplicateKeyException e) {
            return ResponseEntity.status(409).body(Map.of("message", "This venue already has a court with that name"));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid sport"));
        }
    }


    @GetMapping("/venues/{id}/slots")
    public ResponseEntity<?> getSlots(@AuthenticationPrincipal UserDetails userDetails,
                                      @PathVariable long id,
                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        try {
            return ResponseEntity.ok(slotService.getOwnerSlots(userDetails.getUsername(), id, date));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }
    @PostMapping("/courts/{id}/blocks")
    public ResponseEntity<?> blockSlot(@AuthenticationPrincipal UserDetails userDetails,
                                       @PathVariable long id,
                                       @RequestBody BlockRequestDTO body) {
        try {
            Long blockId = slotService.blockSlot(userDetails.getUsername(), id, body);
            return ResponseEntity.status(201).body(Map.of("blockId", blockId));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(409).body(Map.of("message", "This slot is already booked or blocked"));
        }
    }

    @DeleteMapping("/blocks/{id}")
    public ResponseEntity<?> unblockSlot(@AuthenticationPrincipal UserDetails userDetails, @PathVariable long id) {
        try {
            slotService.unblockSlot(userDetails.getUsername(), id);
            return ResponseEntity.noContent().build();
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }


    @GetMapping("/bookings")
    public ResponseEntity<List<OwnerBookingResponseDTO>> getBookings(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) Long venueId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(bookingService.getOwnerBookings(userDetails.getUsername(), venueId, date));
    }
    @PostMapping("/venues")
    public ResponseEntity<?> addVenue(@AuthenticationPrincipal UserDetails userDetails,
                                      @RequestBody VenueRequestDTO body) {
        try {
            Long venueId = venueService.addVenue(userDetails.getUsername(), body);
            return ResponseEntity.status(201).body(Map.of("venueId", venueId, "approvalStatus", "pending"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid area or amenity"));
        }
    }
    @PutMapping("/venues/{id}")
    public ResponseEntity<?> updateVenue(@AuthenticationPrincipal UserDetails userDetails,
                                         @PathVariable long id,
                                         @RequestBody VenueRequestDTO body) {
        try {
            venueService.updateVenue(userDetails.getUsername(), id, body);
            return ResponseEntity.ok(Map.of("venueId", id, "message", "Venue updated"));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid area or amenity"));
        }
    }
    @PutMapping("/courts/{id}")
    public ResponseEntity<?> updateCourt(@AuthenticationPrincipal UserDetails userDetails,
                                         @PathVariable long id,
                                         @RequestBody CourtRequestDTO body) {
        try {
            courtService.updateCourt(userDetails.getUsername(), id, body);
            return ResponseEntity.ok(Map.of("courtId", id, "message", "Court updated"));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        } catch (DuplicateKeyException e) {
            return ResponseEntity.status(409).body(Map.of("message", "This venue already has a court with that name"));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid sport"));
        }
    }

    @DeleteMapping("/courts/{id}")
    public ResponseEntity<?> removeCourt(@AuthenticationPrincipal UserDetails userDetails, @PathVariable long id) {
        try {
            courtService.removeCourt(userDetails.getUsername(), id);
            return ResponseEntity.noContent().build();
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        }
    }


    @GetMapping("/stats")
    public ResponseEntity<?> stats(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(statsService.ownerStats(userDetails.getUsername()));
    }
}