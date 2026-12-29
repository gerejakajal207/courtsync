package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.dto.ChangePasswordRequestDTO;
import com.sgt.quickcourt.dto.ProfileDTO;
import com.sgt.quickcourt.service.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// Always the logged in user's own profile, whatever their role
@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    @Autowired
    ProfileService profileService;

    @GetMapping
    public ProfileDTO getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return profileService.getProfile(userDetails.getUsername());
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(@AuthenticationPrincipal UserDetails userDetails, @RequestBody ProfileDTO body) {
        try {
            return ResponseEntity.ok(profileService.updateProfile(userDetails.getUsername(), body));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DuplicateKeyException e) {
            return ResponseEntity.status(409).body(Map.of("message", "Phone number already registered"));
        }
    }

    @PostMapping("/password")
    public ResponseEntity<?> changePassword(@AuthenticationPrincipal UserDetails userDetails,
                                            @RequestBody ChangePasswordRequestDTO body) {
        try {
            profileService.changePassword(userDetails.getUsername(), body);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
