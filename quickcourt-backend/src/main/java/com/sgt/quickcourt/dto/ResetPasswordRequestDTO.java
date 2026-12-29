package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class ResetPasswordRequestDTO {
    String email;
    String code;
    String newPassword;
}
