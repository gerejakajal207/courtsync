package com.sgt.quickcourt.dto;

import lombok.*;

@Getter
@Setter
public class VenueResponseDTO {
    Long venueId;
    String venueName;
    String area;
    String city;
    String approvalStatus;
    String rejectionReason;
    Integer courtCount;
}