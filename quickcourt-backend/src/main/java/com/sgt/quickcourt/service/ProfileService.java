package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.ChangePasswordRequestDTO;
import com.sgt.quickcourt.dto.ProfileDTO;
import com.sgt.quickcourt.model.User;
import com.sgt.quickcourt.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {
    @Autowired
    UserRepository userRepository;
    @Autowired
    PasswordEncoder passwordEncoder;

    public ProfileDTO getProfile(String email) {
        return userRepository.findProfile(email);
    }

    // Email and role in the request are ignored
    public ProfileDTO updateProfile(String email, ProfileDTO body) {
        AuthService.checkName(body.getFullName());
        AuthService.checkPhone(body.getPhone());
        String businessName = null;
        if (userRepository.findProfile(email).getRole().equals("owner")) {
            AuthService.checkBusinessName(body.getBusinessName());
            businessName = body.getBusinessName().trim();
        }
        userRepository.updateProfile(email, body.getFullName().trim(), body.getPhone(), businessName);
        return userRepository.findProfile(email);
    }

    public void changePassword(String email, ChangePasswordRequestDTO body) {
        User user = userRepository.findByEmail(email).orElseThrow();
        if (body.getCurrentPassword() == null
                || !passwordEncoder.matches(body.getCurrentPassword(), user.getPasswordHash()))
            throw new IllegalArgumentException("Current password is wrong");
        AuthService.checkPassword(body.getNewPassword());
        userRepository.updatePassword(user.getUserId(), passwordEncoder.encode(body.getNewPassword()));
    }
}
