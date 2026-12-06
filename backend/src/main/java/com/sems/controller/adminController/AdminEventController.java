package com.sems.controller.adminController;

import java.sql.Timestamp;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.exception.BusinessException;
import com.sems.common.exception.ResourceNotFoundException;
import com.sems.common.response.ApiResponse;
import com.sems.dto.adminDTO.SaveAdminEventRequest;
import com.sems.dto.adminDTO.UpdateAdminEventStatusRequest;
import com.sems.security.AuthenticatedUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/events")
public class AdminEventController {

    private final JdbcTemplate jdbc;

    public AdminEventController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record OrganizerOption(Integer id, String fullName, String email, String studentCode, String roles) {}

    public record AdminEventItem(
            Integer id,
            String name,
            String description,
            String location,
            String organizerUnit,
            Integer organizerId,
            String managerName,
            String organizerName,
            String eventStart,
            String eventEnd,
            Integer capacity,
            Integer trainingPoints,
            String coverData,
            String status,
            String statusReason,
            Integer registered,
            Integer attendance,
            Integer absent
    ) {}

    @GetMapping
    public ApiResponse<List<AdminEventItem>> listEvents() {
        return ApiResponse.ok(eventRows(null));
    }

    @GetMapping({"/organizers", "/managers"})
    public ApiResponse<List<OrganizerOption>> listActiveOrganizers() {
        List<OrganizerOption> rows = jdbc.query("""
                SELECT u.id,
                       COALESCE(NULLIF(TRIM(u.full_name), ''), u.email) AS full_name,
                       u.email,
                       COALESCE(s.student_code, '') AS student_code,
                       GROUP_CONCAT(DISTINCT r.name ORDER BY r.name) AS roles
                FROM users u
                JOIN user_roles ur ON ur.user_id = u.id
                JOIN roles r ON r.id = ur.role_id
                LEFT JOIN students s ON s.user_id = u.id AND s.status = 'ACTIVE'
                WHERE r.name IN ('STUDENT', 'ORGANIZER') AND u.status = 'ACTIVE'
                GROUP BY u.id, full_name, u.email, s.student_code
                ORDER BY CASE WHEN roles LIKE '%STUDENT%' THEN 0 ELSE 1 END, full_name ASC
                """, (rs, rowNum) -> new OrganizerOption(
                rs.getInt("id"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("student_code"),
                rs.getString("roles")
        ));
        return ApiResponse.ok(rows);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<AdminEventItem> createEvent(@AuthenticationPrincipal AuthenticatedUser current,
                                                   @Valid @RequestBody SaveAdminEventRequest request) {
        validateRequest(request, null);
        String cleanName = request.name().trim();
        String coverText = cleanName.length() > 100
                ? cleanName.substring(0, 100).toUpperCase()
                : cleanName.toUpperCase();
        String cleanUnit = trimToNull(request.organizerUnit());
        String cleanManager = request.organizerId() != null ? null : trimToNull(request.managerName());
        int points = request.trainingPoints() != null ? request.trainingPoints() : 5;
        jdbc.update("""
                INSERT INTO events
                    (name, cover_text, description, location, organizer_unit, organizer_id, manager_name,
                     start_time, end_time, max_participants, training_points, cover_data, status, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PUBLISHED', ?)
                """, cleanName, coverText, request.description().trim(), request.location().trim(),
                cleanUnit, request.organizerId(), cleanManager, request.startTime(), request.endTime(),
                request.maxParticipants(), points, request.coverData(), current.id());
        Integer id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        return ApiResponse.created("Đã tạo sự kiện", eventById(id));
    }

    @PutMapping("/{id}")
    @Transactional
    public ApiResponse<AdminEventItem> updateEvent(@PathVariable Integer id,
                                                   @Valid @RequestBody SaveAdminEventRequest request) {
        validateRequest(request, id);
        String cleanName = request.name().trim();
        String coverText = cleanName.length() > 100
                ? cleanName.substring(0, 100).toUpperCase()
                : cleanName.toUpperCase();
        String cleanUnit = trimToNull(request.organizerUnit());
        String cleanManager = request.organizerId() != null ? null : trimToNull(request.managerName());
        int points = request.trainingPoints() != null ? request.trainingPoints() : 5;
        int updated = jdbc.update("""
                UPDATE events
                SET name = ?, cover_text = ?, description = ?, location = ?, organizer_unit = ?,
                    organizer_id = ?, manager_name = ?, start_time = ?, end_time = ?,
                    max_participants = ?, training_points = ?, cover_data = ?
                WHERE id = ? AND status = 'LOCKED'
                """, cleanName, coverText, request.description().trim(), request.location().trim(),
                cleanUnit, request.organizerId(), cleanManager, request.startTime(), request.endTime(),
                request.maxParticipants(), points, request.coverData(), id);
        if (updated == 0) {
            if (existsEvent(id)) throw new BusinessException(HttpStatus.CONFLICT, "Cần khóa sự kiện trước khi chỉnh sửa");
            throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        }
        return ApiResponse.ok("Đã cập nhật sự kiện", eventById(id));
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public ApiResponse<AdminEventItem> updateStatus(@PathVariable Integer id,
                                                    @Valid @RequestBody UpdateAdminEventStatusRequest request) {
        if (!existsEvent(id)) throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        String currentStatus = jdbc.queryForObject("SELECT status FROM events WHERE id = ?", String.class, id);
        if (currentStatus.equals("DELETED")) throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        if (request.status().equals("PUBLISHED") && !currentStatus.equals("LOCKED")) {
            throw new BusinessException(HttpStatus.CONFLICT, "Chỉ có thể mở khóa sự kiện đang bị khóa");
        }
        if (request.status().equals("LOCKED")
                && !(currentStatus.equals("PUBLISHED") || currentStatus.equals("DRAFT") || currentStatus.equals("LOCKED"))) {
            throw new BusinessException(HttpStatus.CONFLICT, "Không thể khóa sự kiện ở trạng thái hiện tại");
        }
        if (request.status().equals("CANCELLED") && currentStatus.equals("CANCELLED")) {
            throw new BusinessException(HttpStatus.CONFLICT, "Sự kiện đã được hủy");
        }
        if (request.status().equals("LOCKED") || request.status().equals("CANCELLED")) {
            Integer ended = jdbc.queryForObject("""
                    SELECT COUNT(*) FROM events
                    WHERE id = ? AND end_time <= CURRENT_TIMESTAMP
                    """, Integer.class, id);
            if (ended != null && ended > 0) {
                throw new BusinessException(HttpStatus.CONFLICT, "Không thể thay đổi trạng thái sự kiện đã kết thúc");
            }
        }
        if ((request.status().equals("LOCKED") || request.status().equals("CANCELLED"))
                && (request.reason() == null || request.reason().isBlank())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do");
        }
        jdbc.update("UPDATE events SET status = ?, status_reason = ? WHERE id = ?",
                request.status(), request.reason(), id);
        return ApiResponse.ok("Đã cập nhật trạng thái sự kiện", eventById(id));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ApiResponse<Void> deleteEvent(@PathVariable Integer id) {
        if (!existsEvent(id)) throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        String currentStatus = jdbc.queryForObject("SELECT status FROM events WHERE id = ?", String.class, id);
        if (currentStatus.equals("DELETED")) throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        int registrations = jdbc.queryForObject("""
                SELECT COUNT(*) FROM event_registrations
                WHERE event_id = ? AND cancelled_at IS NULL
                """, Integer.class, id);
        if (registrations > 0) {
            throw new BusinessException(HttpStatus.CONFLICT, "Không thể xóa sự kiện đã có sinh viên đăng ký");
        }
        int updated = jdbc.update("""
                UPDATE events SET status = 'DELETED'
                WHERE id = ? AND status <> 'DELETED' AND start_time > CURRENT_TIMESTAMP
                """, id);
        if (updated == 0) {
            throw new BusinessException(HttpStatus.CONFLICT, "Chỉ có thể xóa sự kiện trước giờ bắt đầu");
        }
        return ApiResponse.ok("Đã xóa sự kiện khỏi danh sách quản trị", null);
    }

    private void validateRequest(SaveAdminEventRequest request, Integer eventId) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Thời gian kết thúc phải sau thời gian bắt đầu");
        }
        String cleanUnit = trimToNull(request.organizerUnit());
        String cleanManager = trimToNull(request.managerName());
        if (cleanUnit == null && request.organizerId() == null && cleanManager == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập Khoa / đơn vị tổ chức hoặc chọn / nhập Người quản lý");
        }
        if (request.organizerId() != null) {
            Integer organizerCount = jdbc.queryForObject("""
                    SELECT COUNT(*)
                    FROM users u
                    JOIN user_roles ur ON ur.user_id = u.id
                    JOIN roles r ON r.id = ur.role_id
                    WHERE u.id = ? AND u.status = 'ACTIVE' AND r.name IN ('STUDENT', 'ORGANIZER')
                    """, Integer.class, request.organizerId());
            if (organizerCount == null || organizerCount == 0) {
                throw new BusinessException(HttpStatus.BAD_REQUEST,
                        "Người quản lý được chọn phải là tài khoản Sinh viên hoặc Organizer đang hoạt động");
            }
        }
        if (eventId != null) {
            Integer registrations = jdbc.queryForObject("""
                    SELECT COUNT(*) FROM event_registrations
                    WHERE event_id = ? AND cancelled_at IS NULL
                    """, Integer.class, eventId);
            if (registrations != null && request.maxParticipants() < registrations) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Sức chứa không được thấp hơn số sinh viên đã đăng ký");
            }
        }
    }

    private static String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private boolean existsEvent(Integer id) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE id = ?", Integer.class, id) > 0;
    }

    private AdminEventItem eventById(Integer id) {
        List<AdminEventItem> rows = eventRows(id);
        if (rows.isEmpty()) throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        return rows.get(0);
    }

    private List<AdminEventItem> eventRows(Integer id) {
        String sql = """
                SELECT e.id, e.name, e.description, e.location, e.organizer_unit AS organizerUnit,
                       e.organizer_id AS organizerId, e.manager_name AS managerName,
                       COALESCE(NULLIF(organizer.full_name, ''), NULLIF(e.manager_name, ''), '') AS organizerName,
                       e.start_time AS eventStart, e.end_time AS eventEnd, e.max_participants AS capacity,
                       e.training_points AS trainingPoints,
                       e.cover_data AS coverData, e.status, e.status_reason AS statusReason,
                       COUNT(DISTINCT r.id) AS registered,
                       COUNT(DISTINCT CASE WHEN a.status IN ('PRESENT', 'LATE') THEN r.id END) AS attendance,
                       COUNT(DISTINCT CASE WHEN a.status = 'ABSENT' THEN r.id END) AS absent
                FROM events e
                LEFT JOIN users organizer ON organizer.id = e.organizer_id
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                WHERE e.status <> 'DELETED'
                """ + (id == null ? "" : " AND e.id = ? ") + """
                GROUP BY e.id, e.name, e.description, e.location, e.organizer_unit,
                         e.organizer_id, e.manager_name, organizer.full_name, e.start_time, e.end_time,
                         e.max_participants, e.training_points, e.cover_data, e.status, e.status_reason
                ORDER BY e.start_time DESC
                """;
        RowMapper<AdminEventItem> mapper = (rs, rowNum) -> {
            Timestamp start = rs.getTimestamp("eventStart");
            Timestamp end = rs.getTimestamp("eventEnd");
            return new AdminEventItem(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("description"),
                    rs.getString("location"),
                    rs.getString("organizerUnit"),
                    (Integer) rs.getObject("organizerId"),
                    rs.getString("managerName"),
                    rs.getString("organizerName"),
                    start != null ? start.toLocalDateTime().toString() : null,
                    end != null ? end.toLocalDateTime().toString() : null,
                    (Integer) rs.getObject("capacity"),
                    (Integer) rs.getObject("trainingPoints"),
                    rs.getString("coverData"),
                    rs.getString("status"),
                    rs.getString("statusReason"),
                    rs.getInt("registered"),
                    rs.getInt("attendance"),
                    rs.getInt("absent")
            );
        };
        return id == null ? jdbc.query(sql, mapper) : jdbc.query(sql, mapper, id);
    }
}