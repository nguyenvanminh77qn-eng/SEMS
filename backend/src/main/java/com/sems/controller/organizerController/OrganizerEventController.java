package com.sems.controller.organizerController;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.response.ApiResponse;
import com.sems.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/organizer")
@PreAuthorize("hasRole('ORGANIZER')")
public class OrganizerEventController {

    private final JdbcTemplate jdbc;

    public OrganizerEventController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record OrganizerEventItem(
            Integer id,
            String title,
            String coverText,
            String image,
            String description,
            String location,
            String unit,
            String organizerName,
            String start,
            String end,
            Integer capacity,
            Integer registered,
            String timeStatus
    ) {}

    public record EventRegistrationItem(
            Integer registrationId,
            String registrationCode,
            String id,
            String name,
            String email,
            String className,
            String faculty,
            String attendanceStatus,
            String attendanceMethod,
            String evidenceUrl
    ) {}

    public record AttendanceUpdateRequest(String status) {}

    @GetMapping("/events")
    public ApiResponse<List<OrganizerEventItem>> myAssignedEvents() {
        Integer organizerId = SecurityUtils.requireCurrentUserId();
        LocalDateTime now = LocalDateTime.now();
        List<OrganizerEventItem> rows = jdbc.query("""
                SELECT e.id,
                       e.name,
                       e.cover_text,
                       e.cover_data,
                       e.description,
                       e.location,
                       e.organizer_unit,
                       u.full_name AS organizer_name,
                       e.start_time,
                       e.end_time,
                       e.max_participants,
                       COUNT(DISTINCT r.id) AS registered
                FROM events e
                JOIN users u ON u.id = e.organizer_id
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                WHERE e.organizer_id = ?
                  AND e.status NOT IN ('DRAFT', 'DELETED', 'LOCKED')
                GROUP BY e.id, e.name, e.cover_text, e.cover_data, e.description,
                         e.location, e.organizer_unit, u.full_name,
                         e.start_time, e.end_time, e.max_participants
                ORDER BY e.start_time DESC
                """, (rs, rowNum) -> {
            LocalDateTime startTime = rs.getTimestamp("start_time").toLocalDateTime();
            LocalDateTime endTime = rs.getTimestamp("end_time").toLocalDateTime();
            String timeStatus = now.isBefore(startTime) ? "upcoming"
                    : (now.isAfter(endTime) ? "ended" : "ongoing");
            return new OrganizerEventItem(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("cover_text"),
                    rs.getString("cover_data"),
                    rs.getString("description"),
                    rs.getString("location"),
                    rs.getString("organizer_unit"),
                    rs.getString("organizer_name"),
                    startTime.toString(),
                    endTime.toString(),
                    (Integer) rs.getObject("max_participants"),
                    rs.getInt("registered"),
                    timeStatus
            );
        }, organizerId);
        return ApiResponse.ok(rows);
    }

    @GetMapping("/events/{eventId}/registrations")
    public ApiResponse<List<EventRegistrationItem>> getEventRegistrations(@PathVariable Integer eventId) {
        List<EventRegistrationItem> rows = jdbc.query("""
                SELECT r.id AS registration_id,
                       r.registration_code,
                       s.student_code,
                       s.full_name,
                       COALESCE(NULLIF(r.email, ''), s.email, '') AS email,
                       COALESCE(s.class_name, '') AS class_name,
                       COALESCE(s.faculty_name, '') AS faculty_name,
                       LOWER(COALESCE(a.status, 'none')) AS attendance_status,
                       LOWER(COALESCE(a.method, '')) AS attendance_method,
                       COALESCE(a.evidence_url, '') AS evidence_url
                FROM event_registrations r
                JOIN students s ON s.id = r.student_id
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                WHERE r.event_id = ? AND r.cancelled_at IS NULL
                ORDER BY r.registered_at ASC
                """, (rs, rowNum) -> new EventRegistrationItem(
                rs.getInt("registration_id"),
                rs.getString("registration_code"),
                rs.getString("student_code"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("class_name"),
                rs.getString("faculty_name"),
                rs.getString("attendance_status"),
                rs.getString("attendance_method"),
                rs.getString("evidence_url")
        ), eventId);
        return ApiResponse.ok(rows);
    }

    @PutMapping("/events/{eventId}/attendance/{registrationId}")
    @Transactional
    public ApiResponse<Void> updateOnsiteAttendance(@PathVariable Integer eventId,
                                                    @PathVariable Integer registrationId,
                                                    @RequestBody AttendanceUpdateRequest body) {
        String status = body != null && body.status() != null ? body.status() : "none";
        Integer markerId = SecurityUtils.requireCurrentUserId();
        if ("present".equalsIgnoreCase(status)) {
            jdbc.update("""
                    INSERT INTO attendance_records (registration_id, status, method, checked_in_at, marked_by)
                    VALUES (?, 'PRESENT', 'ONSITE', ?, ?)
                    ON DUPLICATE KEY UPDATE
                        status = 'PRESENT',
                        method = 'ONSITE',
                        checked_in_at = VALUES(checked_in_at),
                        marked_by = VALUES(marked_by)
                    """, registrationId, LocalDateTime.now(), markerId);
        } else {
            jdbc.update("DELETE FROM attendance_records WHERE registration_id = ? AND method = 'ONSITE'",
                    registrationId);
        }
        return ApiResponse.ok("Đã cập nhật điểm danh", null);
    }
}