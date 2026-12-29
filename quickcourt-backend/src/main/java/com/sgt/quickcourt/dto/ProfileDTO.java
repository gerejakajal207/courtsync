package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class ProfileDTO {
    String fullName;
    String email;        // shown only, never updated
    String phone;
    String role;         // shown only, never updated
    String businessName; // owner only
}
