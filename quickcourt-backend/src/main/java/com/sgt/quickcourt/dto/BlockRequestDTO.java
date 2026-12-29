package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class BlockRequestDTO {
    String date;
    String startTime;
    String endTime;
    String reason;
}