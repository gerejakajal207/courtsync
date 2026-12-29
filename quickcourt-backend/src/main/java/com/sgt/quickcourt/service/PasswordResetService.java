package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.ResetPasswordRequestDTO;
import com.sgt.quickcourt.model.User;
import com.sgt.quickcourt.repository.PasswordResetRepository;
import com.sgt.quickcourt.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.concurrent.CompletableFuture;

@Service
public class PasswordResetService {
    static final SecureRandom RANDOM = new SecureRandom();

    @Autowired
    UserRepository userRepository;
    @Autowired
    PasswordResetRepository passwordResetRepository;
    @Autowired
    PasswordEncoder passwordEncoder;
    @Autowired
    MailService mailService;

    // Runs in the background, so the answer is the same and equally fast
    // whether or not the email has an account
    public void sendCode(String email) {
        if (email == null || email.isBlank()) throw new IllegalArgumentException("Enter your email");
        CompletableFuture.runAsync(() -> {
            try {
                User user = userRepository.findByEmail(email.trim()).orElse(null);
                if (user == null || !user.getStatus().equals("active")) return;
                String code = String.format("%06d", RANDOM.nextInt(1_000_000));
                if (passwordResetRepository.saveCode(user.getUserId(), passwordEncoder.encode(code)) == 0) return;
                mailService.sendResetCode(user.getEmail(), user.getFullName(), code);
            } catch (Exception e) {
                System.err.println("Reset code not sent: " + e.getMessage());
            }
        });
    }

    // Not one transaction on purpose: a wrong guess must stay counted
    public void resetPassword(ResetPasswordRequestDTO body) {
        AuthService.checkPassword(body.getNewPassword());
        IllegalArgumentException wrong =
                new IllegalArgumentException("This code is wrong or has expired. Check it, or ask for a new one.");
        if (body.getEmail() == null || body.getCode() == null) throw wrong;

        User user = userRepository.findByEmail(body.getEmail().trim()).orElseThrow(() -> wrong);
        String codeHash = passwordResetRepository.useAttempt(user.getUserId()).orElseThrow(() -> wrong);
        if (!passwordEncoder.matches(body.getCode(), codeHash)) throw wrong;
        // Each code works once, even if two requests arrive together
        if (passwordResetRepository.deleteCode(user.getUserId(), codeHash) == 0) throw wrong;
        userRepository.updatePassword(user.getUserId(), passwordEncoder.encode(body.getNewPassword()));
    }
}
