package com.sems.controller.adminController;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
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

    @GetMapping
    public ApiResponse<List<Map<String, Object>>> listEvents() {
        return ApiResponse.ok(eventRows(null));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<Map<String, Object>> createEvent(@AuthenticationPrincipal AuthenticatedUser current,
                                                        @Valid @RequestBody SaveAdminEventRequest request) {
        validateRequest(request, null);
        jdbc.update("""
                INSERT INTO events
                    (name, description, location, organizer_unit, organizer_id, start_time, end_time,
                     max_participants, cover_data, status, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PUBLISHED', ?)
                """, request.name().trim(), request.description().trim(), request.location().trim(),
                request.organizerUnit().trim(), request.organizerId(), request.startTime(), request.endTime(),
                request.maxParticipants(), request.coverData(), current.id());
        Integer id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        return ApiResponse.created("Đã tạo sự kiện", eventById(id));
    }

    @PutMapping("/{id}")
    @Transactional
    public ApiResponse<Map<String, Object>> updateEvent(@PathVariable Integer id,
                                                        @Valid @RequestBody SaveAdminEventRequest request) {
        validateRequest(request, id);
        int updated = jdbc.update("""
                UPDATE events
                SET name = ?, description = ?, location = ?, organizer_unit = ?, organizer_id = ?,
                    start_time = ?, end_time = ?, max_participants = ?, cover_data = ?
                WHERE id = ? AND status = 'LOCKED'
                """, request.name().trim(), request.description().trim(), request.location().trim(),
                request.organizerUnit().trim(), request.organizerId(), request.startTime(), request.endTime(),
                request.maxParticipants(), request.coverData(), id);
        if (updated == 0) {
            if (existsEvent(id)) throw new BusinessException(HttpStatus.CONFLICT, "Cần khóa sự kiện trước khi chỉnh sửa");
            throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        }
        return ApiResponse.ok("Đã cập nhật sự kiện", eventById(id));
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public ApiResponse<Map<String, Object>> updateStatus(@PathVariable Integer id,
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
        Integer organizerCount = jdbc.queryForObject("""
                SELECT COUNT(*)
                FROM users u
                JOIN user_roles ur ON ur.user_id = u.id
                JOIN roles r ON r.id = ur.role_id
                WHERE u.id = ? AND u.status = 'ACTIVE' AND r.name = 'ORGANIZER'
                """, Integer.class, request.organizerId());
        if (organizerCount == null || organizerCount == 0) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Người phụ trách phải là tài khoản Organizer đang hoạt động");
        }
        if (eventId != null) {
            Integer registrations = jdbc.queryForObject("""
                    SELECT COUNT(*) FROM event_registrations
                    WHERE event_id = ? AND cancelled_at IS NULL
                    """, Integer.class, eventId);
            if (request.maxParticipants() < registrations) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Sức chứa không được thấp hơn số sinh viên đã đăng ký");
            }
        }
    }

    private boolean existsEvent(Integer id) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE id = ?", Integer.class, id) > 0;
    }

    private Map<String, Object> eventById(Integer id) {
        List<Map<String, Object>> rows = eventRows(id);
        if (rows.isEmpty()) throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        return rows.get(0);
    }

    private List<Map<String, Object>> eventRows(Integer id) {
        String sql = """
                SELECT e.id, e.name, e.description, e.location, e.organizer_unit AS organizerUnit,
                       e.organizer_id AS organizerId, organizer.full_name AS organizerName,
                       e.start_time AS eventStart, e.end_time AS eventEnd, e.max_participants AS capacity,
                       e.cover_data AS coverData, e.status, e.status_reason AS statusReason,
                       COUNT(DISTINCT r.id) AS registered,
                       COUNT(DISTINCT CASE WHEN a.status IN ('PRESENT', 'LATE') THEN r.id END) AS attendance,
                       COUNT(DISTINCT CASE WHEN a.status = 'ABSENT' THEN r.id END) AS absent
                FROM events e
                JOIN users organizer ON organizer.id = e.organizer_id
                LEFT JOIN event_registrations r ON r.event_id = e.id AND r.cancelled_at IS NULL
                LEFT JOIN attendance_records a ON a.registration_id = r.id
                WHERE e.status <> 'DELETED'
                """ + (id == null ? "" : " AND e.id = ? ") + """
                GROUP BY e.id, e.name, e.description, e.location, e.organizer_unit,
                         e.organizer_id, organizer.full_name, e.start_time, e.end_time,
                         e.max_participants, e.cover_data, e.status, e.status_reason
                ORDER BY e.start_time DESC
                """;
        return id == null ? jdbc.queryForList(sql) : jdbc.queryForList(sql, id);
    }
}
