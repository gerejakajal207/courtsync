package com.sgt.quickcourt.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
public class VenuePublicResponseDTO {
    Long venueId;
    String venueName;
    String description;
    String address;
    String area;
    String city;
    List<String> amenities;
    List<String> photoUrls;
    List<CourtResponseDTO> courts;
}