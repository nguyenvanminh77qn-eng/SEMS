package com.sems.controller;

import java.util.List;
import java.util.Map;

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
            String managerName,
            String eventStart,
            String eventEnd,
            Integer capacity,
            Integer trainingPoints,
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
                       COALESCE(NULLIF(u.full_name, ''), e.manager_name, '') AS manager_name,
                       e.start_time,
                       e.end_time,
                       e.max_participants,
                       e.training_points,
                       e.status,
                       COUNT(DISTINCT r.id) AS registered
                FROM events e
                LEFT JOIN users u ON u.id = e.organizer_id
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                WHERE e.status = 'PUBLISHED'
                GROUP BY e.id, e.name, e.cover_text, e.cover_data, e.description,
                         e.location, e.organizer_unit, u.full_name, e.manager_name,
                         e.start_time, e.end_time, e.max_participants, e.training_points, e.status
                ORDER BY e.start_time ASC
                """, (rs, rowNum) -> new PublicEventItem(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getString("cover_text"),
                rs.getString("cover_data"),
                rs.getString("description"),
                rs.getString("location"),
                rs.getString("organizer_unit"),
                rs.getString("manager_name"),
                rs.getTimestamp("start_time").toLocalDateTime().toString(),
                rs.getTimestamp("end_time").toLocalDateTime().toString(),
                (Integer) rs.getObject("max_participants"),
                (Integer) rs.getObject("training_points"),
                rs.getString("status"),
                rs.getInt("registered")
        ));
        return ApiResponse.ok(rows);
    }

    @GetMapping("/stats")
    public ApiResponse<Map<String, Object>> getPublicStats() {
        Long eventsCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM events WHERE status = 'PUBLISHED'", Long.class);
        Long studentsCount = jdbc.queryForObject("""
                SELECT COUNT(*)
                FROM students s
                JOIN users u ON u.id = s.user_id
                WHERE s.status = 'ACTIVE' AND u.status = 'ACTIVE'
                """, Long.class);
        Long unitsCount = jdbc.queryForObject("""
                SELECT COUNT(DISTINCT TRIM(organizer_unit))
                FROM events
                WHERE organizer_unit IS NOT NULL AND TRIM(organizer_unit) <> '' AND status = 'PUBLISHED'
                """, Long.class);
        Long registrationsCount = jdbc.queryForObject("""
                SELECT COUNT(*)
                FROM event_registrations r
                JOIN events e ON e.id = r.event_id
                WHERE r.cancelled_at IS NULL AND e.status = 'PUBLISHED'
                """, Long.class);
        return ApiResponse.ok(Map.of(
                "eventsCount", eventsCount != null ? eventsCount : 0L,
                "studentsCount", studentsCount != null ? studentsCount : 0L,
                "unitsCount", unitsCount != null ? unitsCount : 0L,
                "registrationsCount", registrationsCount != null ? registrationsCount : 0L
        ));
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
                       COALESCE(NULLIF(u.full_name, ''), e.manager_name, '') AS manager_name,
                       e.start_time,
                       e.end_time,
                       e.max_participants,
                       e.training_points,
                       e.status,
                       COUNT(DISTINCT r.id) AS registered
                FROM events e
                LEFT JOIN users u ON u.id = e.organizer_id
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                WHERE e.id = ? AND e.status = 'PUBLISHED'
                GROUP BY e.id, e.name, e.cover_text, e.cover_data, e.description,
                         e.location, e.organizer_unit, u.full_name, e.manager_name,
                         e.start_time, e.end_time, e.max_participants, e.training_points, e.status
                """, (rs, rowNum) -> new PublicEventItem(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getString("cover_text"),
                rs.getString("cover_data"),
                rs.getString("description"),
                rs.getString("location"),
                rs.getString("organizer_unit"),
                rs.getString("manager_name"),
                rs.getTimestamp("start_time").toLocalDateTime().toString(),
                rs.getTimestamp("end_time").toLocalDateTime().toString(),
                (Integer) rs.getObject("max_participants"),
                (Integer) rs.getObject("training_points"),
                rs.getString("status"),
                rs.getInt("registered")
        ), id);
        if (rows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        }
        return ApiResponse.ok(rows.get(0));
    }
}