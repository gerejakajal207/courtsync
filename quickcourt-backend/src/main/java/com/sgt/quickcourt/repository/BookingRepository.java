package com.sgt.quickcourt.repository;

import com.sgt.quickcourt.dto.BookingResponseDTO;
import com.sgt.quickcourt.dto.OwnerBookingResponseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public class BookingRepository {
    // The share of the price a player gets back. The venue keeps the rest.
    static final BigDecimal REFUND_SHARE = new BigDecimal("0.50");

    // What was refunded for the reservation r, or null if it was never refunded
    static final String REFUNDED = """
        (SELECT p.refund_amount FROM payments p
         WHERE p.reservation_id = r.reservation_id AND p.payment_status = 'refunded'
         ORDER BY p.payment_id DESC LIMIT 1)
        """;

    @Autowired
    JdbcClient jdbcClient;

    public List<BookingResponseDTO> findMyBookings(long userId, String status) {
        String sql = """
            SELECT r.reservation_id, v.venue_name, c.court_name, s.sport_name AS sport,
                   a.area_name AS area, ci.city_name AS city,
                   to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS date,
                   to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS start_time,
                   to_char(r.end_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS end_time,
                   r.amount, r.status,
                   (SELECT p.payment_status FROM payments p
                    WHERE p.reservation_id = r.reservation_id
                    ORDER BY p.payment_id DESC LIMIT 1) AS payment_status,
                   (r.status = 'confirmed' AND r.start_at > now()) AS can_cancel,
                   round(r.amount * :share, 2) AS cancel_refund,
                   %s AS refund_amount
            FROM reservations r
            JOIN courts c ON c.court_id = r.court_id
            JOIN venues v ON v.venue_id = c.venue_id
            JOIN sports s ON s.sport_id = c.sport_id
            JOIN areas a ON a.area_id = v.area_id
            JOIN cities ci ON ci.city_id = a.city_id
            WHERE r.created_by = :userId AND r.type = 'booking'
              AND r.status = :status AND r.active_yn = 1
            ORDER BY r.start_at
            """.formatted(REFUNDED);
        return jdbcClient.sql(sql)
                .param("userId", userId)
                .param("status", status)
                .param("share", REFUND_SHARE)
                .query(BookingResponseDTO.class)
                .list();
    }
    public int cancelBooking(long reservationId, long userId) {
        String sql = """
        UPDATE reservations SET status = 'cancelled'
        WHERE reservation_id = :reservationId
          AND created_by = :userId
          AND type = 'booking'
          AND status = 'confirmed'
          AND start_at > now()
        """;
        return jdbcClient.sql(sql)
                .param("reservationId", reservationId)
                .param("userId", userId)
                .update();
    }

    // Simulated: records the refund, no money moves. Returns the refunded amount.
    public BigDecimal refundPayment(long reservationId) {
        String sql = """
        UPDATE payments SET payment_status = 'refunded', refund_amount = round(amount * :share, 2)
        WHERE reservation_id = :reservationId AND payment_status = 'success'
        RETURNING refund_amount
        """;
        return jdbcClient.sql(sql)
                .param("share", REFUND_SHARE)
                .param("reservationId", reservationId)
                .query(BigDecimal.class)
                .optional()
                .orElse(BigDecimal.ZERO);
    }
    public List<OwnerBookingResponseDTO> findBookingsForOwner(long ownerId, Long venueId, LocalDate date) {
        String sql = """
        SELECT r.reservation_id, u.full_name AS player_name, v.venue_name, c.court_name,
               to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS date,
               to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS start_time,
               to_char(r.end_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS end_time,
               r.amount, r.status, %s AS refund_amount
        FROM reservations r
        JOIN users u ON u.user_id = r.created_by
        JOIN courts c ON c.court_id = r.court_id
        JOIN venues v ON v.venue_id = c.venue_id
        WHERE v.owner_id = :ownerId
          AND r.type = 'booking'
          AND r.status IN ('confirmed', 'cancelled')
          AND (CAST(:venueId AS bigint) IS NULL OR v.venue_id = :venueId)
          AND (CAST(:date AS date) IS NULL
               OR CAST(r.start_at AT TIME ZONE 'Asia/Kolkata' AS date) = :date)
        ORDER BY r.start_at
        """.formatted(REFUNDED);
        return jdbcClient.sql(sql)
                .param("ownerId", ownerId)
                .param("venueId", venueId, java.sql.Types.BIGINT)
                .param("date", date, java.sql.Types.DATE)
                .query(OwnerBookingResponseDTO.class)
                .list();
    }
    // Frees expired holds on this court, and any unpaid hold this player already has
    public void releaseHolds(long courtId, long userId) {
        jdbcClient.sql("""
        UPDATE reservations SET status = 'expired'
        WHERE status = 'pending'
          AND ((court_id = :courtId AND hold_until < now()) OR created_by = :userId)
        """)
                .param("courtId", courtId)
                .param("userId", userId)
                .update();
    }

    public Long insertHold(long courtId, long userId, LocalDateTime start, LocalDateTime end, BigDecimal amount) {
        return jdbcClient.sql("""
        INSERT INTO reservations (court_id, created_by, type, start_at, end_at, amount, status, hold_until)
        VALUES (:courtId, :userId, 'booking',
                CAST(:start AS timestamp) AT TIME ZONE 'Asia/Kolkata',
                CAST(:end AS timestamp) AT TIME ZONE 'Asia/Kolkata',
                :amount, 'pending', now() + interval '5 minutes')
        RETURNING reservation_id
        """)
                .param("courtId", courtId)
                .param("userId", userId)
                .param("start", start)
                .param("end", end)
                .param("amount", amount)
                .query(Long.class)
                .single();
    }
    public int confirmBooking(long reservationId, long userId) {
        return jdbcClient.sql("""
        UPDATE reservations SET status = 'confirmed', hold_until = NULL
        WHERE reservation_id = :reservationId AND created_by = :userId
          AND type = 'booking' AND status = 'pending' AND hold_until > now()
        """)
                .param("reservationId", reservationId)
                .param("userId", userId)
                .update();
    }

    public void insertPayment(long reservationId) {
        jdbcClient.sql("""
        INSERT INTO payments (reservation_id, amount, payment_status)
        SELECT reservation_id, amount, 'success' FROM reservations
        WHERE reservation_id = :reservationId
        """)
                .param("reservationId", reservationId)
                .update();
    }
    public java.util.Map<String, Object> findConfirmation(long reservationId) {
        return jdbcClient.sql("""
        SELECT u.phone, u.full_name AS name, v.venue_name AS venue, c.court_name AS court, r.amount,
               to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'DD Mon YYYY') AS day,
               to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS start_time,
               to_char(r.end_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS end_time
        FROM reservations r
        JOIN users u ON u.user_id = r.created_by
        JOIN courts c ON c.court_id = r.court_id
        JOIN venues v ON v.venue_id = c.venue_id
        WHERE r.reservation_id = :id
        """)
                .param("id", reservationId)
                .query()
                .singleRow();
    }
}