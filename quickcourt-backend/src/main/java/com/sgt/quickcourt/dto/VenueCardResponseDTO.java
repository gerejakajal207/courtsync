package com.sgt.quickcourt.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
public class VenueCardResponseDTO {
    Long venueId;
    String venueName;
    String area;
    String city;
    String sports;            // "Badminton, Football"
    BigDecimal startingPrice; // cheapest court
    String photoUrl;
    Long bookingCount;
    Double latitude;
    Double longitude;
}