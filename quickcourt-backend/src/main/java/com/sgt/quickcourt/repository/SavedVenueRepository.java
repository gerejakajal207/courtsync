package com.sgt.quickcourt.repository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class SavedVenueRepository {
    @Autowired
    JdbcClient jdbcClient;

    public List<Long> findSavedIds(long userId) {
        return jdbcClient.sql("SELECT venue_id FROM saved_venues WHERE user_id = :userId AND active_yn = 1")
                .param("userId", userId)
                .query(Long.class)
                .list();
    }

    public void save(long userId, long venueId) {
        jdbcClient.sql("""
            INSERT INTO saved_venues (user_id, venue_id) VALUES (:userId, :venueId)
            ON CONFLICT (user_id, venue_id) DO UPDATE SET active_yn = 1
            """)
                .param("userId", userId)
                .param("venueId", venueId)
                .update();
    }

    public void remove(long userId, long venueId) {
        jdbcClient.sql("UPDATE saved_venues SET active_yn = 0 WHERE user_id = :userId AND venue_id = :venueId")
                .param("userId", userId)
                .param("venueId", venueId)
                .update();
    }
}