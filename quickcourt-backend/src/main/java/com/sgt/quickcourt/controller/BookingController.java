package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.dto.BookingRequestDTO;
import com.sgt.quickcourt.service.BookingService;
import com.sgt.quickcourt.service.WhatsAppService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.ConcurrencyFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    @Autowired
    BookingService bookingService;

    @Autowired
    WhatsAppService whatsAppService;

    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(@AuthenticationPrincipal UserDetails userDetails,
                                           @RequestParam(defaultValue = "confirmed") String status) {
        try {
            return ResponseEntity.ok(bookingService.getMyBookings(userDetails.getUsername(), status));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@AuthenticationPrincipal UserDetails userDetails,
                                           @PathVariable long id) {
        try {
            var refund = bookingService.cancelBooking(userDetails.getUsername(), id);
            return ResponseEntity.ok(Map.of("reservationId", id, "status", "cancelled", "refundAmount", refund));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> holdSlot(@AuthenticationPrincipal UserDetails userDetails,
                                      @RequestBody BookingRequestDTO body) {
        try {
            return ResponseEntity.status(201).body(bookingService.holdSlot(userDetails.getUsername(), body));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DataIntegrityViolationException | ConcurrencyFailureException e) {
            return ResponseEntity.status(409).body(Map.of("message", "Slot just taken. Please choose another."));
        }
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<?> payBooking(@AuthenticationPrincipal UserDetails userDetails, @PathVariable long id) {
        try {
            bookingService.payBooking(userDetails.getUsername(), id);
            whatsAppService.sendConfirmation(id);
            return ResponseEntity.ok(Map.of("reservationId", id, "status", "confirmed"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        }
    }
}