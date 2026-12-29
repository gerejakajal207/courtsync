package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.SignupRequestDTO;
import com.sgt.quickcourt.model.User;
import com.sgt.quickcourt.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService implements UserDetailsService {
    @Autowired
    UserRepository userRepository;
    @Autowired
    PasswordEncoder passwordEncoder;

    // Spring Security calls this during login
    @Override
    public UserDetails loadUserByUsername(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .roles(user.getRole().toUpperCase())
                .disabled(!user.getStatus().equals("active"))
                .build();
    }

    // The same rules for signup, the profile page and password resets
    static void checkName(String name) {
        if (name == null || name.isBlank())
            throw new IllegalArgumentException("Full name is required");
    }

    static void checkPhone(String phone) {
        if (phone == null || !phone.matches("[6-9]\\d{9}"))
            throw new IllegalArgumentException("Enter a valid 10-digit phone number");
    }

    static void checkPassword(String password) {
        if (password == null || !password.matches("(?=.*[A-Za-z])(?=.*\\d).{8,64}"))
            throw new IllegalArgumentException("Password needs at least 8 characters, with a letter and a number");
    }

    static void checkBusinessName(String businessName) {
        if (businessName == null || businessName.isBlank())
            throw new IllegalArgumentException("Business name is required");
    }

    public Long signup(SignupRequestDTO body) {
        checkName(body.getFullName());
        if (body.getEmail() == null || !body.getEmail().trim().matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+"))
            throw new IllegalArgumentException("Enter a valid email");
        checkPhone(body.getPhone());
        checkPassword(body.getPassword());
        // Admins are created in the database, never through signup
        if (body.getRole() == null || !List.of("user", "owner").contains(body.getRole()))
            throw new IllegalArgumentException("Please select a role");
        if (body.getRole().equals("owner")) checkBusinessName(body.getBusinessName());

        return userRepository.insertUser(body, passwordEncoder.encode(body.getPassword()));
    }
}