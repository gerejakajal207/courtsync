package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.repository.LookupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class LookupController {
    @Autowired
    LookupRepository lookupRepository;

    @GetMapping("/cities")
    public List<Map<String, Object>> cities() { return lookupRepository.findCities(); }

    @GetMapping("/cities/{id}/areas")
    public List<Map<String, Object>> areas(@PathVariable long id) { return lookupRepository.findAreas(id); }

    @GetMapping("/sports")
    public List<Map<String, Object>> sports() { return lookupRepository.findSports(); }

    @GetMapping("/amenities")
    public List<Map<String, Object>> amenities() { return lookupRepository.findAmenities(); }

    @GetMapping("/areas/nearest")
    public ResponseEntity<?> nearestArea(@RequestParam double lat, @RequestParam double lng) {
        Optional<Map<String, Object>> area = lookupRepository.findNearestArea(lat, lng);
        if (area.isEmpty()) return ResponseEntity.status(404).body(Map.of("message", "No venues found near you"));
        return ResponseEntity.ok(area.get());
    }

}