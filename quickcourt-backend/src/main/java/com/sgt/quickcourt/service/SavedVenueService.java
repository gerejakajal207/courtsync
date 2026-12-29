package com.sgt.quickcourt.service;

import com.sgt.quickcourt.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class SavedVenueService {
    @Autowired
    SavedVenueRepository savedVenueRepository;
    @Autowired
    VenueRepository venueRepository;
    @Autowired
    UserRepository userRepository;

    public List<Long> getSavedIds(String email) {
        return savedVenueRepository.findSavedIds(userRepository.findUserIdByEmail(email));
    }

    public void save(String email, long venueId) {
        venueRepository.findApprovedVenue(venueId)
                .orElseThrow(() -> new NoSuchElementException("This venue is not available"));
        savedVenueRepository.save(userRepository.findUserIdByEmail(email), venueId);
    }

    public void remove(String email, long venueId) {
        savedVenueRepository.remove(userRepository.findUserIdByEmail(email), venueId);
    }
}