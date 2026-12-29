package com.sgt.quickcourt.repository;

import com.sgt.quickcourt.dto.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.Types;
import java.util.List;
import java.util.Optional;

@Repository
public class VenueRepository {
    @Autowired
    JdbcClient jdbcClient;

    public List<VenueResponseDTO> findVenuesByOwner(long ownerId) {
        String sql = """
            SELECT v.venue_id, v.venue_name, a.area_name AS area, ci.city_name AS city,
                   v.approval_status, v.rejection_reason,
                   (SELECT count(*) FROM courts c
                    WHERE c.venue_id = v.venue_id AND c.active_yn = 1) AS court_count
            FROM venues v
            JOIN areas a ON a.area_id = v.area_id
            JOIN cities ci ON ci.city_id = a.city_id
            WHERE v.owner_id = :ownerId AND v.active_yn = 1
            ORDER BY v.venue_id
            """;
        return jdbcClient.sql(sql)
                .param("ownerId", ownerId)
                .query(VenueResponseDTO.class)
                .list();
    }
    public Optional<VenueDetailResponseDTO> findVenueDetail(long venueId, long ownerId) {
        String sql = """
        SELECT v.venue_id, v.venue_name, v.description, v.address,
               a.city_id, v.area_id, v.approval_status, v.rejection_reason
        FROM venues v
        JOIN areas a ON a.area_id = v.area_id
        WHERE v.venue_id = :venueId AND v.owner_id = :ownerId AND v.active_yn = 1
        """;
        return jdbcClient.sql(sql)
                .param("venueId", venueId)
                .param("ownerId", ownerId)
                .query(VenueDetailResponseDTO.class)
                .optional();
    }

    public List<Long> findAmenityIds(long venueId) {
        return jdbcClient.sql("SELECT amenity_id FROM venue_amenities WHERE venue_id = :venueId AND active_yn = 1")
                .param("venueId", venueId)
                .query(Long.class)
                .list();
    }

    public List<String> findPhotoUrls(long venueId) {
        return jdbcClient.sql("SELECT photo_url FROM venue_photos WHERE venue_id = :venueId AND active_yn = 1 ORDER BY photo_id")
                .param("venueId", venueId)
                .query(String.class)
                .list();
    }
    public Long insertVenue(VenueRequestDTO body, long ownerId) {
        String sql = """
        INSERT INTO venues (owner_id, area_id, venue_name, description, address)
        VALUES (:ownerId, :areaId, :venueName, :description, :address)
        RETURNING venue_id
        """;
        return jdbcClient.sql(sql)
                .param("ownerId", ownerId)
                .param("areaId", body.getAreaId())
                .param("venueName", body.getVenueName())
                .param("description", body.getDescription())
                .param("address", body.getAddress())
                .query(Long.class)
                .single();
    }

    public void insertAmenity(long venueId, long amenityId) {
        jdbcClient.sql("""
        INSERT INTO venue_amenities (venue_id, amenity_id) VALUES (:venueId, :amenityId)
        ON CONFLICT (venue_id, amenity_id) DO UPDATE SET active_yn = 1
        """)
                .param("venueId", venueId)
                .param("amenityId", amenityId)
                .update();
    }

    public void insertPhoto(long venueId, String photoUrl) {
        jdbcClient.sql("INSERT INTO venue_photos (venue_id, photo_url) VALUES (:venueId, :photoUrl)")
                .param("venueId", venueId)
                .param("photoUrl", photoUrl)
                .update();
    }
    // An approved venue goes back to the admin when its name, address or area changes.
    // A rejected one goes back after any edit. Capital letters and outer spaces don't count as a change.
    public int updateVenue(long venueId, long ownerId, VenueRequestDTO body) {
        String sql = """
        UPDATE venues
        SET venue_name = :venueName,
            description = :description,
            address = :address,
            area_id = :areaId,
            rejection_reason = CASE WHEN approval_status = 'rejected' THEN NULL ELSE rejection_reason END,
            approval_status = CASE
                WHEN approval_status = 'rejected'
                     OR lower(btrim(venue_name)) <> lower(btrim(:venueName))
                     OR lower(btrim(address)) <> lower(btrim(:address))
                     OR area_id <> :areaId
                THEN 'pending' ELSE approval_status END
        WHERE venue_id = :venueId AND owner_id = :ownerId AND active_yn = 1
        """;
        return jdbcClient.sql(sql)
                .param("venueName", body.getVenueName())
                .param("description", body.getDescription())
                .param("address", body.getAddress())
                .param("areaId", body.getAreaId())
                .param("venueId", venueId)
                .param("ownerId", ownerId)
                .update();
    }

    public void deactivateAmenitiesAndPhotos(long venueId) {
        jdbcClient.sql("UPDATE venue_amenities SET active_yn = 0 WHERE venue_id = :venueId AND active_yn = 1")
                .param("venueId", venueId).update();
        jdbcClient.sql("UPDATE venue_photos SET active_yn = 0 WHERE venue_id = :venueId AND active_yn = 1")
                .param("venueId", venueId).update();
    }
    public List<VenueCardResponseDTO> searchVenues(String search, Long cityId, Long areaId, Long sportId, BigDecimal maxPrice) {
        String sql = """
        SELECT v.venue_id, v.venue_name, a.area_name AS area, ci.city_name AS city,
               a.latitude, a.longitude,
               string_agg(DISTINCT s.sport_name, ', ') AS sports,
               min(c.price_per_hour) AS starting_price,
               (SELECT p.photo_url FROM venue_photos p
                WHERE p.venue_id = v.venue_id AND p.active_yn = 1
                ORDER BY p.photo_id LIMIT 1) AS photo_url,
               (SELECT count(*) FROM reservations r
                JOIN courts c3 ON c3.court_id = r.court_id
                WHERE c3.venue_id = v.venue_id AND r.type = 'booking'
                  AND r.status = 'confirmed') AS booking_count
        FROM venues v
        JOIN areas a ON a.area_id = v.area_id
        JOIN cities ci ON ci.city_id = a.city_id
        JOIN courts c ON c.venue_id = v.venue_id AND c.active_yn = 1
        JOIN sports s ON s.sport_id = c.sport_id
        WHERE v.approval_status = 'approved' AND v.active_yn = 1
          AND (CAST(:search AS text) IS NULL OR v.venue_name ILIKE '%' || :search || '%')
          AND (CAST(:cityId AS bigint) IS NULL OR a.city_id = :cityId)
          AND (CAST(:areaId AS bigint) IS NULL OR v.area_id = :areaId)
          AND EXISTS (SELECT 1 FROM courts c2
                      WHERE c2.venue_id = v.venue_id AND c2.active_yn = 1
                        AND (CAST(:sportId AS bigint) IS NULL OR c2.sport_id = :sportId)
                        AND (CAST(:maxPrice AS numeric) IS NULL OR c2.price_per_hour <= :maxPrice))
        GROUP BY v.venue_id, a.area_name, ci.city_name, a.latitude, a.longitude
        ORDER BY v.venue_name
        """;
        return jdbcClient.sql(sql)
                .param("search", search, Types.VARCHAR)
                .param("cityId", cityId, Types.BIGINT)
                .param("areaId", areaId, Types.BIGINT)
                .param("sportId", sportId, Types.BIGINT)
                .param("maxPrice", maxPrice, Types.NUMERIC)
                .query(VenueCardResponseDTO.class)
                .list();
    }

    public Optional<VenuePublicResponseDTO> findApprovedVenue(long venueId) {
        String sql = """
        SELECT v.venue_id, v.venue_name, v.description, v.address,
               a.area_name AS area, ci.city_name AS city
        FROM venues v
        JOIN areas a ON a.area_id = v.area_id
        JOIN cities ci ON ci.city_id = a.city_id
        WHERE v.venue_id = :venueId AND v.approval_status = 'approved' AND v.active_yn = 1
        """;
        return jdbcClient.sql(sql)
                .param("venueId", venueId)
                .query(VenuePublicResponseDTO.class)
                .optional();
    }

    public List<String> findAmenityNames(long venueId) {
        return jdbcClient.sql("""
        SELECT am.amenity_name FROM venue_amenities va
        JOIN amenities am ON am.amenity_id = va.amenity_id
        WHERE va.venue_id = :venueId AND va.active_yn = 1
        ORDER BY am.amenity_name
        """)
                .param("venueId", venueId)
                .query(String.class)
                .list();
    }
    public List<AdminVenueResponseDTO> findVenuesByStatus(String status) {
        return jdbcClient.sql("""
        SELECT v.venue_id, v.venue_name, v.description, v.address,
               a.area_name AS area, ci.city_name AS city,
               u.full_name AS owner_name, u.business_name,
               v.approval_status, v.rejection_reason,
               to_char(v.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS submitted_on
        FROM venues v
        JOIN areas a ON a.area_id = v.area_id
        JOIN cities ci ON ci.city_id = a.city_id
        JOIN users u ON u.user_id = v.owner_id
        WHERE v.approval_status = :status AND v.active_yn = 1
        ORDER BY v.created_at
        """)
                .param("status", status)
                .query(AdminVenueResponseDTO.class)
                .list();
    }

    // Works only while the venue is pending
    public int decideVenue(long venueId, String status, String reason) {
        return jdbcClient.sql("""
        UPDATE venues SET approval_status = :status, rejection_reason = :reason
        WHERE venue_id = :venueId AND approval_status = 'pending' AND active_yn = 1
        """)
                .param("status", status)
                .param("reason", reason, Types.VARCHAR)
                .param("venueId", venueId)
                .update();
    }
}