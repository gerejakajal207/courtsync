package com.sgt.quickcourt.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
public class BookingResponseDTO {
    Long reservationId;
    String venueName;
    String courtName;
    String sport;
    String area;
    String city;
    String date;
    String startTime;
    String endTime;
    BigDecimal amount;
    String status;
    String paymentStatus;
    Boolean canCancel;
    BigDecimal cancelRefund; // what the player would get back by cancelling now
    BigDecimal refundAmount; // what was refunded, for cancelled bookings
}