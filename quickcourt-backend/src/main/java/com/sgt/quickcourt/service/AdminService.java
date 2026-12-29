package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.AdminVenueResponseDTO;
import com.sgt.quickcourt.repository.CourtRepository;
import com.sgt.quickcourt.repository.VenueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {
    @Autowired
    VenueRepository venueRepository;
    @Autowired
    CourtRepository courtRepository;

    public List<AdminVenueResponseDTO> getVenues(String status) {
        if (!List.of("pending", "approved", "rejected").contains(status))
            throw new IllegalArgumentException("Status must be pending, approved or rejected");

        List<AdminVenueResponseDTO> venues = venueRepository.findVenuesByStatus(status);
        for (AdminVenueResponseDTO venue : venues) {
            venue.setAmenities(venueRepository.findAmenityNames(venue.getVenueId()));
            venue.setPhotoUrls(venueRepository.findPhotoUrls(venue.getVenueId()));
            venue.setCourts(courtRepository.findCourtsByVenue(venue.getVenueId()));
        }
        return venues;
    }

    public void approve(long venueId) {
        if (venueRepository.decideVenue(venueId, "approved", null) == 0)
            throw new IllegalStateException("This venue is no longer pending");
    }

    public void reject(long venueId, String reason) {
        if (reason == null || reason.isBlank())
            throw new IllegalArgumentException("Please give a reason");
        if (venueRepository.decideVenue(venueId, "rejected", reason.trim()) == 0)
            throw new IllegalStateException("This venue is no longer pending");
    }
}