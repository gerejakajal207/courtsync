package com.sgt.quickcourt.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
public class OwnerBookingResponseDTO {
    Long reservationId;
    String playerName;
    String venueName;
    String courtName;
    String date;
    String startTime;
    String endTime;
    BigDecimal amount;
    String status;
    BigDecimal refundAmount; // for cancelled bookings
}