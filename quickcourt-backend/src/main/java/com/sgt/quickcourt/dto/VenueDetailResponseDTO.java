package com.sgt.quickcourt.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
public class VenueDetailResponseDTO {
    Long venueId;
    String venueName;
    String description;
    String address;
    Long cityId;
    Long areaId;
    String approvalStatus;
    String rejectionReason;
    List<Long> amenityIds;
    List<String> photoUrls;
    List<CourtResponseDTO> courts;
}