package com.sems.controller;

import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.exception.ResourceNotFoundException;
import com.sems.common.response.ApiResponse;

@RestController
@RequestMapping("/api/v1/public/events")
public class PublicEventController {

    private final JdbcTemplate jdbc;

    public PublicEventController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record PublicEventItem(
            Integer id,
            String name,
            String coverText,
            String coverData,
            String description,
            String location,
            String organizerUnit,
            String eventStart,
            String eventEnd,
            Integer capacity,
            String status,
            Integer registered
    ) {}

    @GetMapping
    public ApiResponse<List<PublicEventItem>> getPublicEvents() {
        List<PublicEventItem> rows = jdbc.query("""
                SELECT e.id,
                       e.name,
                       e.cover_text,
                       e.cover_data,
                       e.description,
                       e.location,
                       e.organizer_unit,
                       e.start_time,
                       e.end_time,
                       e.max_participants,
                       e.status,
                       COUNT(DISTINCT r.id) AS registered
                FROM events e
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                WHERE e.status = 'PUBLISHED'
                GROUP BY e.id, e.name, e.cover_text, e.cover_data, e.description,
                         e.location, e.organizer_unit, e.start_time, e.end_time,
                         e.max_participants, e.status
                ORDER BY e.start_time ASC
                """, (rs, rowNum) -> new PublicEventItem(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getString("cover_text"),
                rs.getString("cover_data"),
                rs.getString("description"),
                rs.getString("location"),
                rs.getString("organizer_unit"),
                rs.getTimestamp("start_time").toLocalDateTime().toString(),
                rs.getTimestamp("end_time").toLocalDateTime().toString(),
                (Integer) rs.getObject("max_participants"),
                rs.getString("status"),
                rs.getInt("registered")
        ));
        return ApiResponse.ok(rows);
    }

    @GetMapping("/{id}")
    public ApiResponse<PublicEventItem> getPublicEventDetail(@PathVariable Integer id) {
        List<PublicEventItem> rows = jdbc.query("""
                SELECT e.id,
                       e.name,
                       e.cover_text,
                       e.cover_data,
                       e.description,
                       e.location,
                       e.organizer_unit,
                       e.start_time,
                       e.end_time,
                       e.max_participants,
                       e.status,
                       COUNT(DISTINCT r.id) AS registered
                FROM events e
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                WHERE e.id = ? AND e.status = 'PUBLISHED'
                GROUP BY e.id, e.name, e.cover_text, e.cover_data, e.description,
                         e.location, e.organizer_unit, e.start_time, e.end_time,
                         e.max_participants, e.status
                """, (rs, rowNum) -> new PublicEventItem(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getString("cover_text"),
                rs.getString("cover_data"),
                rs.getString("description"),
                rs.getString("location"),
                rs.getString("organizer_unit"),
                rs.getTimestamp("start_time").toLocalDateTime().toString(),
                rs.getTimestamp("end_time").toLocalDateTime().toString(),
                (Integer) rs.getObject("max_participants"),
                rs.getString("status"),
                rs.getInt("registered")
        ), id);
        if (rows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        }
        return ApiResponse.ok(rows.get(0));
    }
}