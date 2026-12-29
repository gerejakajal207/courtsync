package com.sgt.quickcourt.service;

import com.sgt.quickcourt.dto.*;
import com.sgt.quickcourt.repository.CourtRepository;
import com.sgt.quickcourt.repository.LookupRepository;
import com.sgt.quickcourt.repository.UserRepository;
import com.sgt.quickcourt.repository.VenueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class VenueService {
    @Autowired
    VenueRepository venueRepository;
    @Autowired
    UserRepository userRepository;
    @Autowired
    LookupRepository lookupRepository;

    public List<VenueResponseDTO> getMyVenues(String email) {
        Long ownerId = userRepository.findUserIdByEmail(email);
        return venueRepository.findVenuesByOwner(ownerId);
    }
    @Autowired
    CourtRepository courtRepository;

    public VenueDetailResponseDTO getVenueDetail(String email, long venueId) {
        Long ownerId = userRepository.findUserIdByEmail(email);
        VenueDetailResponseDTO venue = venueRepository.findVenueDetail(venueId, ownerId)
                .orElseThrow(() -> new NoSuchElementException("Venue not found"));

        venue.setAmenityIds(venueRepository.findAmenityIds(venueId));
        venue.setPhotoUrls(venueRepository.findPhotoUrls(venueId));
        venue.setCourts(courtRepository.findCourtsByVenue(venueId));
        return venue;
    }
    @Transactional
    public Long addVenue(String email, VenueRequestDTO body) {
        validateVenue(body);
        setArea(body);
        Long ownerId = userRepository.findUserIdByEmail(email);
        Long venueId = venueRepository.insertVenue(body, ownerId);
        saveAmenitiesAndPhotos(venueId, body);
        return venueId;
    }

    private void validateVenue(VenueRequestDTO body) {
        if (body.getVenueName() == null || body.getVenueName().isBlank())
            throw new IllegalArgumentException("Venue name is required");
        if (body.getAddress() == null || body.getAddress().isBlank())
            throw new IllegalArgumentException("Address is required");
        if (body.getAreaId() == null && (body.getCityName() == null || body.getCityName().isBlank()
                || body.getAreaName() == null || body.getAreaName().isBlank()))
            throw new IllegalArgumentException("City and area are required");
    }

    private void saveAmenitiesAndPhotos(long venueId, VenueRequestDTO body) {
        if (body.getAmenityIds() != null)
            body.getAmenityIds().forEach(id -> venueRepository.insertAmenity(venueId, id));
        if (body.getPhotoUrls() != null)
            body.getPhotoUrls().forEach(url -> venueRepository.insertPhoto(venueId, url));
    }
    @Transactional
    public void updateVenue(String email, long venueId, VenueRequestDTO body) {
        validateVenue(body);
        setArea(body);
        Long ownerId = userRepository.findUserIdByEmail(email);
        if (venueRepository.updateVenue(venueId, ownerId, body) == 0)
            throw new NoSuchElementException("Venue not found");

        venueRepository.deactivateAmenitiesAndPhotos(venueId);
        saveAmenitiesAndPhotos(venueId, body);
    }
    public List<VenueCardResponseDTO> searchVenues(String search, Long cityId, Long areaId, Long sportId, BigDecimal maxPrice) {
        return venueRepository.searchVenues(search, cityId, areaId, sportId, maxPrice);
    }
    public VenuePublicResponseDTO getPublicVenue(long venueId) {
        VenuePublicResponseDTO venue = venueRepository.findApprovedVenue(venueId)
                .orElseThrow(() -> new NoSuchElementException("This venue is not available"));
        venue.setAmenities(venueRepository.findAmenityNames(venueId));
        venue.setPhotoUrls(venueRepository.findPhotoUrls(venueId));
        venue.setCourts(courtRepository.findCourtsByVenue(venueId));
        return venue;
    }

    private void setArea(VenueRequestDTO body) {
        if (body.getAreaId() == null)
            body.setAreaId(lookupRepository.findOrCreateArea(body.getCityName().trim(), body.getAreaName().trim()));
    }
}