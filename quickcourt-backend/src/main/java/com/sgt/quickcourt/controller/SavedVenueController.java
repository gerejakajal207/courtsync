package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.service.SavedVenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/saved-venues")
public class SavedVenueController {
    @Autowired
    SavedVenueService savedVenueService;

    @GetMapping
    public List<Long> getSaved(@AuthenticationPrincipal UserDetails userDetails) {
        return savedVenueService.getSavedIds(userDetails.getUsername());
    }

    @PostMapping("/{venueId}")
    public ResponseEntity<?> save(@AuthenticationPrincipal UserDetails userDetails, @PathVariable long venueId) {
        try {
            savedVenueService.save(userDetails.getUsername(), venueId);
            return ResponseEntity.noContent().build();
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{venueId}")
    public ResponseEntity<?> remove(@AuthenticationPrincipal UserDetails userDetails, @PathVariable long venueId) {
        savedVenueService.remove(userDetails.getUsername(), venueId);
        return ResponseEntity.noContent().build();
    }
}