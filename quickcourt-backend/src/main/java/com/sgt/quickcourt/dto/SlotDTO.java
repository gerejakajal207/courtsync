package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class SlotDTO {
    String startTime;
    String endTime;
    String status;   // available, booked or blocked
    Long blockId;    // only for blocked slots
}