package com.sgt.quickcourt.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
public class VenueRequestDTO {
    String venueName;
    String description;
    String address;
    Long areaId;
    List<Long> amenityIds;
    List<String> photoUrls;
    String cityName;
    String areaName;
}