package com.sgt.quickcourt.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
public class CourtResponseDTO {
    Long courtId;
    String courtName;
    Long sportId;
    String sport;
    BigDecimal pricePerHour;
    String openTime;
    String closeTime;
}