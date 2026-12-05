package com.sems.controller.adminController;

import java.time.Year;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.response.ApiResponse;

@RestController
@RequestMapping("/api/v1/admin/analytics")
public class AdminAnalyticsController {

    private final JdbcTemplate jdbc;

    public AdminAnalyticsController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/overview")
    public ApiResponse<Map<String, Object>> overview() {
        int year = Year.now().getValue();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("students", jdbc.queryForObject("""
                SELECT COUNT(*)
                FROM students s
                JOIN users u ON u.id = s.user_id
                WHERE s.status = 'ACTIVE' AND u.status = 'ACTIVE'
                """, Long.class));
        result.put("eventsCount", jdbc.queryForObject(
                "SELECT COUNT(*) FROM events WHERE status <> 'DELETED'", Long.class));
        result.put("unitsCount", jdbc.queryForObject("""
                SELECT COUNT(DISTINCT organizer_unit)
                FROM events
                WHERE organizer_unit IS NOT NULL AND organizer_unit <> '' AND status <> 'DELETED'
                """, Long.class));
        result.put("events", eventRows(year));
        return ApiResponse.ok(result);
    }

    @GetMapping("/events")
    public ApiResponse<Map<String, Object>> eventStatistics(@RequestParam(required = false) Integer year) {
        int selectedYear = year == null ? Year.now().getValue() : year;
        List<Map<String, Object>> monthly = jdbc.queryForList("""
                SELECT MONTH(start_time) AS month,
                       COUNT(*) AS total,
                       SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled,
                       SUM(CASE WHEN status <> 'CANCELLED' AND end_time < CURRENT_TIMESTAMP THEN 1 ELSE 0 END) AS past,
                       SUM(CASE WHEN status <> 'CANCELLED' AND start_time > CURRENT_TIMESTAMP THEN 1 ELSE 0 END) AS upcoming
                FROM events
                WHERE YEAR(start_time) = ? AND status <> 'DELETED'
                GROUP BY MONTH(start_time)
                ORDER BY MONTH(start_time)
                """, selectedYear);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("monthly", monthly);
        result.put("events", eventRows(selectedYear));
        return ApiResponse.ok(result);
    }

    @GetMapping("/students")
    public ApiResponse<Map<String, Object>> studentStatistics(@RequestParam(required = false) Integer year) {
        int selectedYear = year == null ? Year.now().getValue() : year;
        Map<String, Object> totals = jdbc.queryForMap("""
                SELECT COUNT(*) AS registrations,
                       COUNT(DISTINCT r.student_id) AS unique_students,
                       SUM(CASE WHEN a.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END) AS attended
                FROM event_registrations r
                JOIN events e ON e.id = r.event_id
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                WHERE YEAR(e.start_time) = ? AND e.status <> 'DELETED' AND r.cancelled_at IS NULL
                """, selectedYear);
        List<Map<String, Object>> monthly = jdbc.queryForList("""
                SELECT MONTH(e.start_time) AS month, COUNT(*) AS value
                FROM event_registrations r
                JOIN events e ON e.id = r.event_id
                WHERE YEAR(e.start_time) = ? AND e.status <> 'DELETED' AND r.cancelled_at IS NULL
                GROUP BY MONTH(e.start_time)
                ORDER BY MONTH(e.start_time)
                """, selectedYear);
        Map<String, Object> result = new LinkedHashMap<>(totals);
        result.put("monthly", monthly);
        result.put("events", eventRows(selectedYear));
        return ApiResponse.ok(result);
    }

    @GetMapping("/registrations")
    public ApiResponse<Map<String, Object>> registrationStatistics(@RequestParam(required = false) Integer year) {
        int selectedYear = year == null ? Year.now().getValue() : year;
        Map<String, Object> totals = jdbc.queryForMap("""
                SELECT COUNT(r.id) AS registrations,
                       SUM(CASE WHEN a.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END) AS attended,
                       AVG(rv.rating) AS average_rating
                FROM events e
                LEFT JOIN event_registrations r
                    ON r.event_id = e.id AND r.cancelled_at IS NULL
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                LEFT JOIN event_reviews rv
                    ON rv.registration_id = r.id AND rv.status = 'VISIBLE'
                WHERE YEAR(e.start_time) = ? AND e.status <> 'DELETED'
                """, selectedYear);
        Map<String, Object> result = new LinkedHashMap<>(totals);
        result.put("events", eventRows(selectedYear));
        return ApiResponse.ok(result);
    }

    @GetMapping("/units")
    public ApiResponse<Map<String, Object>> unitStatistics(@RequestParam(required = false) Integer year) {
        int selectedYear = year == null ? Year.now().getValue() : year;
        List<Map<String, Object>> units = jdbc.queryForList("""
                SELECT COALESCE(NULLIF(e.organizer_unit, ''), 'Chưa phân đơn vị') AS name,
                       COUNT(DISTINCT e.id) AS events,
                       COUNT(DISTINCT r.student_id) AS students,
                       COUNT(DISTINCT CASE WHEN a.status IN ('PRESENT', 'LATE') THEN r.student_id END) AS attended_students
                FROM events e
                LEFT JOIN event_registrations r
                    ON r.event_id = e.id AND r.cancelled_at IS NULL
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                WHERE YEAR(e.start_time) = ? AND e.status <> 'DELETED'
                GROUP BY COALESCE(NULLIF(e.organizer_unit, ''), 'Chưa phân đơn vị')
                ORDER BY events DESC, students DESC
                """, selectedYear);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("units", units);
        result.put("events", eventRows(selectedYear));
        return ApiResponse.ok(result);
    }

    private List<Map<String, Object>> eventRows(int year) {
        return jdbc.queryForList("""
                SELECT e.id, e.name,
                       COALESCE(NULLIF(e.organizer_unit, ''), 'Chưa phân đơn vị') AS organizer,
                       e.start_time AS event_start, e.end_time AS event_end,
                       e.location, e.max_participants, e.status,
                       COUNT(DISTINCT r.id) AS registrations,
                       COUNT(DISTINCT r.student_id) AS unique_students,
                       COUNT(DISTINCT CASE WHEN a.status IN ('PRESENT', 'LATE') THEN r.id END) AS attended,
                       COUNT(DISTINCT CASE WHEN a.status = 'ABSENT' THEN r.id END) AS absent,
                       AVG(rv.rating) AS rating,
                       COUNT(DISTINCT rv.id) AS reviews_count
                FROM events e
                LEFT JOIN event_registrations r
                    ON r.event_id = e.id AND r.cancelled_at IS NULL
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                LEFT JOIN event_reviews rv
                    ON rv.registration_id = r.id AND rv.status = 'VISIBLE'
                WHERE YEAR(e.start_time) = ? AND e.status <> 'DELETED'
                GROUP BY e.id, e.name, e.organizer_unit, e.start_time, e.end_time,
                         e.location, e.max_participants, e.status
                ORDER BY e.start_time DESC
                """, year);
    }
}
