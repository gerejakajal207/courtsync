package com.sgt.quickcourt.repository;

import com.sgt.quickcourt.model.Reservation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public class SlotRepository {
    @Autowired
    JdbcClient jdbcClient;

    public List<Reservation> findReservations(long venueId, LocalDate date) {
        String sql = """
            SELECT r.reservation_id, r.court_id, r.type,
                   r.start_at AT TIME ZONE 'Asia/Kolkata' AS start_at,
                   r.end_at AT TIME ZONE 'Asia/Kolkata' AS end_at
            FROM reservations r
            JOIN courts c ON c.court_id = r.court_id
            WHERE c.venue_id = :venueId
              AND CAST(r.start_at AT TIME ZONE 'Asia/Kolkata' AS date) = :date
              AND (r.status = 'confirmed' OR (r.status = 'pending' AND r.hold_until > now()))
            """;
        return jdbcClient.sql(sql)
                .param("venueId", venueId)
                .param("date", date)
                .query(Reservation.class)
                .list();
    }
    public void expireOldHolds(long courtId) {
        jdbcClient.sql("""
        UPDATE reservations SET status = 'expired'
        WHERE court_id = :courtId AND status = 'pending' AND hold_until < now()
        """)
                .param("courtId", courtId)
                .update();
    }

    public Long insertBlock(long courtId, long ownerId, LocalDateTime start, LocalDateTime end, String reason) {
        return jdbcClient.sql("""
        INSERT INTO reservations (court_id, created_by, type, start_at, end_at, status, block_reason)
        VALUES (:courtId, :ownerId, 'block',
                CAST(:start AS timestamp) AT TIME ZONE 'Asia/Kolkata',
                CAST(:end AS timestamp) AT TIME ZONE 'Asia/Kolkata',
                'confirmed', :reason)
        RETURNING reservation_id
        """)
                .param("courtId", courtId)
                .param("ownerId", ownerId)
                .param("start", start)
                .param("end", end)
                .param("reason", reason)
                .query(Long.class)
                .single();
    }

    public int removeBlock(long blockId, long ownerId) {
        return jdbcClient.sql("""
        UPDATE reservations SET status = 'cancelled'
        WHERE reservation_id = :blockId AND type = 'block' AND status = 'confirmed'
          AND court_id IN (SELECT c.court_id FROM courts c
                           JOIN venues v ON v.venue_id = c.venue_id
                           WHERE v.owner_id = :ownerId)
        """)
                .param("blockId", blockId)
                .param("ownerId", ownerId)
                .update();
    }
}