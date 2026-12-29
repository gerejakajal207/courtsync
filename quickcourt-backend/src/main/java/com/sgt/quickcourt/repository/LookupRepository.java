package com.sgt.quickcourt.repository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.*;

@Repository
public class LookupRepository {
    @Autowired
    JdbcClient jdbcClient;

    public List<Map<String, Object>> findCities() {
        return jdbcClient.sql("SELECT city_id AS \"cityId\", city_name AS \"cityName\" FROM cities WHERE active_yn = 1 ORDER BY city_name")
                .query().listOfRows();
    }

    public List<Map<String, Object>> findAreas(long cityId) {
        return jdbcClient.sql("SELECT area_id AS \"areaId\", area_name AS \"areaName\" FROM areas WHERE city_id = :cityId AND active_yn = 1 ORDER BY area_name")
                .param("cityId", cityId)
                .query().listOfRows();
    }

    public List<Map<String, Object>> findSports() {
        return jdbcClient.sql("SELECT sport_id AS \"sportId\", sport_name AS \"sportName\" FROM sports WHERE active_yn = 1 ORDER BY sport_name")
                .query().listOfRows();
    }

    public List<Map<String, Object>> findAmenities() {
        return jdbcClient.sql("SELECT amenity_id AS \"amenityId\", amenity_name AS \"amenityName\" FROM amenities WHERE active_yn = 1 ORDER BY amenity_name")
                .query().listOfRows();
    }
    // Nearest area that has at least one approved venue with a court
    public Optional<Map<String, Object>> findNearestArea(double lat, double lng) {
        return jdbcClient.sql("""
        SELECT a.area_name AS "areaName", ci.city_name AS "cityName",
               round(CAST(6371 * acos(least(1, greatest(-1,
                   sin(radians(:lat)) * sin(radians(a.latitude)) +
                   cos(radians(:lat)) * cos(radians(a.latitude)) * cos(radians(a.longitude) - radians(:lng))
               ))) AS numeric), 1) AS "distanceKm"
        FROM areas a
        JOIN cities ci ON ci.city_id = a.city_id
        WHERE a.active_yn = 1 AND a.latitude IS NOT NULL AND a.longitude IS NOT NULL
          AND EXISTS (SELECT 1 FROM venues v
                      JOIN courts c ON c.venue_id = v.venue_id AND c.active_yn = 1
                      WHERE v.area_id = a.area_id AND v.approval_status = 'approved' AND v.active_yn = 1)
        ORDER BY "distanceKm"
        LIMIT 1
        """)
                .param("lat", lat)
                .param("lng", lng)
                .query().listOfRows().stream().findFirst();
    }
    // Uses the existing city and area if they exist, otherwise creates them
    public Long findOrCreateArea(String cityName, String areaName) {
        Long cityId = jdbcClient.sql("SELECT city_id FROM cities WHERE lower(city_name) = lower(:name)")
                .param("name", cityName).query(Long.class).optional()
                .orElseGet(() -> jdbcClient.sql("INSERT INTO cities (city_name) VALUES (:name) RETURNING city_id")
                        .param("name", cityName).query(Long.class).single());

        return jdbcClient.sql("SELECT area_id FROM areas WHERE city_id = :cityId AND lower(area_name) = lower(:name)")
                .param("cityId", cityId).param("name", areaName).query(Long.class).optional()
                .orElseGet(() -> jdbcClient.sql("INSERT INTO areas (city_id, area_name) VALUES (:cityId, :name) RETURNING area_id")
                        .param("cityId", cityId).param("name", areaName).query(Long.class).single());
    }
}