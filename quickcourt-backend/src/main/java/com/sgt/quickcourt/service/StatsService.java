package com.sgt.quickcourt.service;

import com.sgt.quickcourt.repository.StatsRepository;
import com.sgt.quickcourt.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class StatsService {
    @Autowired
    StatsRepository statsRepository;
    @Autowired
    UserRepository userRepository;

    public Map<String, Object> ownerStats(String email) {
        return build(userRepository.findUserIdByEmail(email));
    }

    public Map<String, Object> adminStats() {
        return build(null);
    }

    private Map<String, Object> build(Long ownerId) {
        return Map.of(
                "summary", statsRepository.summary(ownerId),
                "trend", statsRepository.trend(ownerId),
                "peakHours", statsRepository.peakHours(ownerId),
                "revenueByVenue", statsRepository.revenueByVenue(ownerId));
    }
}