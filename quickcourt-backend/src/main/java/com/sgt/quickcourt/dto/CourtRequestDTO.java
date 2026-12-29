package com.sgt.quickcourt.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
public class CourtRequestDTO {
    String courtName;
    Long sportId;
    BigDecimal pricePerHour;
    String openTime;
    String closeTime;
}