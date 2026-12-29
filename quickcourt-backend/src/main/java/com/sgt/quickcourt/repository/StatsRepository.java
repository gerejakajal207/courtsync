package com.sgt.quickcourt.repository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.List;
import java.util.Map;

@Repository
public class StatsRepository {
    @Autowired
    JdbcClient jdbcClient;

    // ownerId null = the whole platform, for the admin
    static final String FROM = """
        FROM reservations r
        JOIN courts c ON c.court_id = r.court_id
        JOIN venues v ON v.venue_id = c.venue_id
        WHERE r.type = 'booking' AND (CAST(:ownerId AS bigint) IS NULL OR v.owner_id = :ownerId)
        """;

    // The full price of a confirmed booking, or the cancellation charge kept from a cancelled one
    static final String EARNED = """
        CASE r.status
             WHEN 'confirmed' THEN r.amount
             WHEN 'cancelled' THEN coalesce((SELECT sum(p.amount - p.refund_amount) FROM payments p
                                            WHERE p.reservation_id = r.reservation_id
                                              AND p.payment_status = 'refunded'), 0)
             ELSE 0 END
        """;

    public Map<String, Object> summary(Long ownerId) {
        String sql = """
            SELECT count(*) FILTER (WHERE r.status = 'confirmed') AS bookings,
                   coalesce(sum(%s), 0) AS revenue,
                   count(*) FILTER (WHERE r.status = 'confirmed' AND r.start_at > now()) AS upcoming,
                   count(*) FILTER (WHERE r.status = 'cancelled') AS cancelled
            """.formatted(EARNED) + FROM;
        return jdbcClient.sql(sql).param("ownerId", ownerId, Types.BIGINT).query().singleRow();
    }

    // Bookings made on each of the last 7 days
    public List<Map<String, Object>> trend(Long ownerId) {
        return list("""
            SELECT to_char(d.day, 'DD Mon') AS label, count(b.day) AS value
            FROM generate_series(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') - interval '6 days',
                                 date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata'),
                                 interval '1 day') AS d(day)
            LEFT JOIN (SELECT date_trunc('day', r.created_at AT TIME ZONE 'Asia/Kolkata') AS day
            """ + FROM + " AND r.status = 'confirmed') b ON b.day = d.day GROUP BY d.day ORDER BY d.day", ownerId);
    }

    public List<Map<String, Object>> peakHours(Long ownerId) {
        return list("SELECT to_char(r.start_at AT TIME ZONE 'Asia/Kolkata', 'HH24') || ':00' AS label, count(*) AS value "
                + FROM + " AND r.status = 'confirmed' GROUP BY 1 ORDER BY 1", ownerId);
    }

    public List<Map<String, Object>> revenueByVenue(Long ownerId) {
        return list("SELECT v.venue_name AS label, sum(" + EARNED + ") AS value "
                + FROM + " GROUP BY v.venue_id, v.venue_name HAVING sum(" + EARNED + ") > 0 ORDER BY 2 DESC LIMIT 5", ownerId);
    }

    private List<Map<String, Object>> list(String sql, Long ownerId) {
        return jdbcClient.sql(sql).param("ownerId", ownerId, Types.BIGINT).query().listOfRows();
    }
}