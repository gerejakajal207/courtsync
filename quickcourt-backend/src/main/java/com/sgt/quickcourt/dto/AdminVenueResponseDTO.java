package com.sgt.quickcourt.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
public class AdminVenueResponseDTO {
    Long venueId;
    String venueName;
    String description;
    String address;
    String area;
    String city;
    String ownerName;
    String businessName;
    String approvalStatus;
    String rejectionReason;
    String submittedOn;
    List<String> amenities;
    List<String> photoUrls;
    List<CourtResponseDTO> courts;
}