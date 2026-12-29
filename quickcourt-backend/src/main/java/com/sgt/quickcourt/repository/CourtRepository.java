package com.sgt.quickcourt.repository;

import com.sgt.quickcourt.dto.CourtRequestDTO;
import com.sgt.quickcourt.dto.CourtResponseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class CourtRepository {
    @Autowired
    JdbcClient jdbcClient;

    public List<CourtResponseDTO> findCourtsByVenue(long venueId) {
        String sql = """
            SELECT c.court_id, c.court_name, c.sport_id, s.sport_name AS sport,
                   c.price_per_hour,
                   to_char(c.open_time, 'HH24:MI') AS open_time,
                   to_char(c.close_time, 'HH24:MI') AS close_time
            FROM courts c
            JOIN sports s ON s.sport_id = c.sport_id
            WHERE c.venue_id = :venueId AND c.active_yn = 1
            ORDER BY c.court_id
            """;
        return jdbcClient.sql(sql)
                .param("venueId", venueId)
                .query(CourtResponseDTO.class)
                .list();
    }
    public Long insertCourt(long venueId, CourtRequestDTO body) {
        String sql = """
        INSERT INTO courts (venue_id, sport_id, court_name, price_per_hour, open_time, close_time)
        VALUES (:venueId, :sportId, :courtName, :pricePerHour,
                CAST(:openTime AS time), CAST(:closeTime AS time))
        RETURNING court_id
        """;
        return jdbcClient.sql(sql)
                .param("venueId", venueId)
                .param("sportId", body.getSportId())
                .param("courtName", body.getCourtName().trim())
                .param("pricePerHour", body.getPricePerHour())
                .param("openTime", body.getOpenTime())
                .param("closeTime", body.getCloseTime())
                .query(Long.class)
                .single();
    }
    public Optional<CourtResponseDTO> findCourtByOwner(long courtId, long ownerId) {
        String sql = """
        SELECT c.court_id, c.court_name,
               to_char(c.open_time, 'HH24:MI') AS open_time,
               to_char(c.close_time, 'HH24:MI') AS close_time
        FROM courts c
        JOIN venues v ON v.venue_id = c.venue_id
        WHERE c.court_id = :courtId AND v.owner_id = :ownerId AND c.active_yn = 1
        """;
        return jdbcClient.sql(sql)
                .param("courtId", courtId)
                .param("ownerId", ownerId)
                .query(CourtResponseDTO.class)
                .optional();
    }
    public int updateCourt(long courtId, long ownerId, CourtRequestDTO body) {
        String sql = """
        UPDATE courts
        SET court_name = :courtName, sport_id = :sportId, price_per_hour = :pricePerHour,
            open_time = CAST(:openTime AS time), close_time = CAST(:closeTime AS time)
        WHERE court_id = :courtId AND active_yn = 1
          AND venue_id IN (SELECT venue_id FROM venues WHERE owner_id = :ownerId)
        """;
        return jdbcClient.sql(sql)
                .param("courtName", body.getCourtName().trim())
                .param("sportId", body.getSportId())
                .param("pricePerHour", body.getPricePerHour())
                .param("openTime", body.getOpenTime())
                .param("closeTime", body.getCloseTime())
                .param("courtId", courtId)
                .param("ownerId", ownerId)
                .update();
    }

    public int removeCourt(long courtId, long ownerId) {
        return jdbcClient.sql("""
        UPDATE courts SET active_yn = 0
        WHERE court_id = :courtId AND active_yn = 1
          AND venue_id IN (SELECT venue_id FROM venues WHERE owner_id = :ownerId)
        """)
                .param("courtId", courtId)
                .param("ownerId", ownerId)
                .update();
    }

    // Upcoming bookings that don't fit between these hours
    public long countBookingsOutside(long courtId, String openTime, String closeTime) {
        return jdbcClient.sql("""
        SELECT count(*) FROM reservations
        WHERE court_id = :courtId AND type = 'booking' AND start_at > now()
          AND (status = 'confirmed' OR (status = 'pending' AND hold_until > now()))
          AND (CAST(start_at AT TIME ZONE 'Asia/Kolkata' AS time) < CAST(:openTime AS time)
               OR CAST(end_at AT TIME ZONE 'Asia/Kolkata' AS time) > CAST(:closeTime AS time))
        """)
                .param("courtId", courtId)
                .param("openTime", openTime)
                .param("closeTime", closeTime)
                .query(Long.class)
                .single();
    }

    public long countUpcomingBookings(long courtId) {
        return jdbcClient.sql("""
        SELECT count(*) FROM reservations
        WHERE court_id = :courtId AND type = 'booking' AND start_at > now()
          AND (status = 'confirmed' OR (status = 'pending' AND hold_until > now()))
        """)
                .param("courtId", courtId)
                .query(Long.class)
                .single();
    }
    public Optional<CourtResponseDTO> findBookableCourt(long courtId) {
        return jdbcClient.sql("""
        SELECT c.court_id, c.court_name, c.price_per_hour,
               to_char(c.open_time, 'HH24:MI') AS open_time,
               to_char(c.close_time, 'HH24:MI') AS close_time
        FROM courts c
        JOIN venues v ON v.venue_id = c.venue_id
        WHERE c.court_id = :courtId AND c.active_yn = 1
          AND v.active_yn = 1 AND v.approval_status = 'approved'
        """)
                .param("courtId", courtId)
                .query(CourtResponseDTO.class)
                .optional();
    }
}