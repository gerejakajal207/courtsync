package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class ChangePasswordRequestDTO {
    String currentPassword;
    String newPassword;
}
