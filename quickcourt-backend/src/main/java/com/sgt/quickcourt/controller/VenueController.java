package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.dto.VenueCardResponseDTO;
import com.sgt.quickcourt.service.SlotService;
import com.sgt.quickcourt.service.VenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/venues")
public class VenueController {
    @Autowired
    VenueService venueService;
    @Autowired
    SlotService slotService;

    @GetMapping
    public ResponseEntity<List<VenueCardResponseDTO>> searchVenues(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long cityId,
            @RequestParam(required = false) Long areaId,
            @RequestParam(required = false) Long sportId,
            @RequestParam(required = false) BigDecimal maxPrice) {
        return ResponseEntity.ok(venueService.searchVenues(search, cityId, areaId, sportId, maxPrice));
    }


    @GetMapping("/{id}")
    public ResponseEntity<?> getVenue(@PathVariable long id) {
        try {
            return ResponseEntity.ok(venueService.getPublicVenue(id));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}/slots")
    public ResponseEntity<?> getSlots(@PathVariable long id,
                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        try {
            return ResponseEntity.ok(slotService.getPlayerSlots(id, date));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }
}