package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class SignupRequestDTO {
    String fullName;
    String email;
    String phone;
    String password;
    String role;         // user or owner
    String businessName; // owner only
}