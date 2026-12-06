package com.sems.controller;

import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.exception.ResourceNotFoundException;
import com.sems.common.response.ApiResponse;
import com.sems.security.AuthenticatedUser;

/**
 * Thông báo của người dùng đang đăng nhập (đọc từ bảng notifications do admin gửi).
 * Đường dẫn /api/v1/student/notifications khớp với auth-core.js (studentRequest).
 * Chỉ truy cập được thông báo có user_id = người đăng nhập (lấy từ JWT).
 */
@RestController
@RequestMapping("/api/v1/student/notifications")
public class StudentNotificationController {

    private final JdbcTemplate jdbc;

    public StudentNotificationController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> list(@AuthenticationPrincipal AuthenticatedUser current) {
        List<Map<String, Object>> items = jdbc.queryForList("""
                SELECT n.id, n.title, n.content, n.type, n.is_read AS isRead,
                       n.created_at AS createdAt, n.event_id AS eventId,
                       COALESCE(u.full_name, 'Quản trị hệ thống') AS sender
                FROM notifications n
                LEFT JOIN users u ON u.id = n.created_by
                WHERE n.user_id = ?
                ORDER BY n.created_at DESC, n.id DESC
                """, current.id());
        long unread = items.stream().filter(i -> !Boolean.TRUE.equals(toBool(i.get("isRead")))).count();
        return ApiResponse.ok(Map.of("items", items, "unreadCount", unread));
    }

    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> detail(@AuthenticationPrincipal AuthenticatedUser current,
                                                   @PathVariable Integer id) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT n.id, n.title, n.content, n.type, n.is_read AS isRead,
                       n.created_at AS createdAt, n.event_id AS eventId,
                       COALESCE(u.full_name, 'Quản trị hệ thống') AS sender
                FROM notifications n
                LEFT JOIN users u ON u.id = n.created_by
                WHERE n.id = ? AND n.user_id = ?
                """, id, current.id());
        if (rows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy thông báo");
        }
        return ApiResponse.ok(rows.get(0));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Void> markRead(@AuthenticationPrincipal AuthenticatedUser current,
                                      @PathVariable Integer id) {
        int updated = jdbc.update("""
                UPDATE notifications SET is_read = TRUE, read_at = COALESCE(read_at, NOW())
                WHERE id = ? AND user_id = ?
                """, id, current.id());
        if (updated == 0) {
            throw new ResourceNotFoundException("Không tìm thấy thông báo");
        }
        return ApiResponse.ok("Đã đánh dấu đã đọc", null);
    }

    @PatchMapping("/read-all")
    public ApiResponse<Void> markAllRead(@AuthenticationPrincipal AuthenticatedUser current) {
        jdbc.update("""
                UPDATE notifications SET is_read = TRUE, read_at = NOW()
                WHERE user_id = ? AND is_read = FALSE
                """, current.id());
        return ApiResponse.ok("Đã đánh dấu tất cả đã đọc", null);
    }

    private static Boolean toBool(Object v) {
        if (v instanceof Boolean b) return b;
        if (v instanceof Number n) return n.intValue() != 0;
        return false;
    }
}
