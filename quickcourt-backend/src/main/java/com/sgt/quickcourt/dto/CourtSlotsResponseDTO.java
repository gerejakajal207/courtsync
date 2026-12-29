package com.sgt.quickcourt.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class CourtSlotsResponseDTO {
    Long courtId;
    String courtName;
    List<SlotDTO> slots;
}