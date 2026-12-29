package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.dto.ForgotPasswordRequestDTO;
import com.sgt.quickcourt.dto.ResetPasswordRequestDTO;
import com.sgt.quickcourt.dto.SignupRequestDTO;
import com.sgt.quickcourt.model.User;
import com.sgt.quickcourt.repository.UserRepository;
import com.sgt.quickcourt.service.AuthService;
import com.sgt.quickcourt.service.PasswordResetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    UserRepository userRepository;
    @Autowired
    AuthService authService;
    @Autowired
    PasswordResetService passwordResetService;

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(Map.of("fullName", user.getFullName(), "role", user.getRole()));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequestDTO body) {
        try {
            Long userId = authService.signup(body);
            return ResponseEntity.status(201).body(Map.of("userId", userId, "role", body.getRole()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (DuplicateKeyException e) {
            String field = String.valueOf(e.getMessage()).contains("users_email_key") ? "Email" : "Phone number";
            return ResponseEntity.status(409).body(Map.of("message", field + " already registered"));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequestDTO body) {
        try {
            passwordResetService.sendCode(body.getEmail());
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequestDTO body) {
        try {
            passwordResetService.resetPassword(body);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
