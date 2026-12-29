package com.sgt.quickcourt.model;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString
public class Reservation {
    Long reservationId;
    Long courtId;
    String type;
    LocalDateTime startAt;
    LocalDateTime endAt;
}