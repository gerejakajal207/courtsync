package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class BookingRequestDTO {
    Long courtId;
    String date;
    String startTime;
    String endTime;
}