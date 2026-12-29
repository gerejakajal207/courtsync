package com.sgt.quickcourt.model;

import lombok.*;

@Getter
@Setter
@ToString(exclude = "passwordHash")
public class User {
    Long userId;
    String fullName;
    String email;
    String phone;
    String passwordHash;
    String role;
    String status;
}