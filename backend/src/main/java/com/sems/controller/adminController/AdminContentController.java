package com.sems.controller.adminController;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.LinkedHashSet;
import java.util.Set;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.sems.common.exception.BusinessException;
import com.sems.common.exception.ResourceNotFoundException;
import com.sems.common.response.ApiResponse;
import com.sems.dto.adminDTO.SaveAdminNewsRequest;
import com.sems.dto.adminDTO.SendAdminNotificationRequest;
import com.sems.security.AuthenticatedUser;
import com.sems.service.TrainingScoreService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminContentController {

    private final JdbcTemplate jdbc;
    private final TrainingScoreService trainingScoreService;

    public AdminContentController(JdbcTemplate jdbc, TrainingScoreService trainingScoreService) {
        this.jdbc = jdbc;
        this.trainingScoreService = trainingScoreService;
    }

    @GetMapping("/news")
    public ApiResponse<List<Map<String, Object>>> listNews() {
        return ApiResponse.ok(jdbc.queryForList("""
                SELECT n.id, n.title, n.content AS body, n.cover_data AS image,
                       n.created_at AS createdAt, n.updated_at AS updatedAt, u.full_name AS author
                FROM admin_news n
                JOIN users u ON u.id = n.author_id
                ORDER BY n.created_at DESC, n.id DESC
                """));
    }

    @PostMapping("/news")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Map<String, Object>> createNews(@AuthenticationPrincipal AuthenticatedUser current,
                                                       @Valid @RequestBody SaveAdminNewsRequest request) {
        jdbc.update("INSERT INTO admin_news (title, content, cover_data, author_id) VALUES (?, ?, ?, ?)",
                request.title().trim(), request.content().trim(), request.coverData(), current.id());
        Integer id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        return ApiResponse.created("Đã đăng bài viết", findNews(id));
    }

    @PutMapping("/news/{id}")
    public ApiResponse<Map<String, Object>> updateNews(@PathVariable Integer id,
                                                       @Valid @RequestBody SaveAdminNewsRequest request) {
        int updated = jdbc.update("""
                UPDATE admin_news SET title = ?, content = ?, cover_data = ?
                WHERE id = ?
                """, request.title().trim(), request.content().trim(), request.coverData(), id);
        if (updated == 0) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết");
        }
        return ApiResponse.ok("Đã cập nhật bài viết", findNews(id));
    }

    @DeleteMapping("/news/{id}")
    public ApiResponse<Void> deleteNews(@PathVariable Integer id) {
        if (jdbc.update("DELETE FROM admin_news WHERE id = ?", id) == 0) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết");
        }
        return ApiResponse.ok("Đã xóa bài viết", null);
    }

    @GetMapping("/training-scores")
    public ApiResponse<List<Map<String, Object>>> listTrainingScores(
            @RequestParam(required = false) String schoolYear,
            @RequestParam(required = false) String semester) {
        trainingScoreService.syncEndedEventsScores();
        StringBuilder sql = new StringBuilder("""
                SELECT ts.id, s.student_code AS studentCode, s.full_name AS studentName,
                       s.faculty_name AS faculty, s.class_name AS className,
                       ts.school_year AS schoolYear, ts.semester, ts.score,
                       ts.rank_name AS rankName, ts.eligible,
                       COUNT(a.id) AS activitiesCount
                FROM training_scores ts
                JOIN students s ON s.id = ts.student_id
                JOIN users u ON u.id = s.user_id AND u.status = 'ACTIVE'
                LEFT JOIN training_score_activities a ON a.training_score_id = ts.id
                WHERE s.status = 'ACTIVE'
                """);
        List<Object> params = new ArrayList<>();
        if (schoolYear != null && !schoolYear.isBlank()) {
            sql.append(" AND ts.school_year = ?");
            params.add(schoolYear.trim());
        }
        if (semester != null && !semester.isBlank()) {
            sql.append(" AND ts.semester = ?");
            params.add(semester.trim());
        }
        sql.append("""
                 GROUP BY ts.id, s.student_code, s.full_name, s.faculty_name, s.class_name,
                          ts.school_year, ts.semester, ts.score, ts.rank_name, ts.eligible
                 ORDER BY ts.school_year DESC, ts.semester DESC, s.student_code ASC
                """);
        return ApiResponse.ok(jdbc.queryForList(sql.toString(), params.toArray()));
    }

    @GetMapping("/training-scores/options")
    public ApiResponse<Map<String, Object>> listTrainingScoreOptions() {
        List<Map<String, Object>> schoolYearRows = jdbc.queryForList("""
                SELECT DISTINCT school_year AS value
                FROM training_scores
                WHERE school_year IS NOT NULL AND school_year <> ''
                ORDER BY school_year DESC
                """);
        List<Map<String, Object>> semesterRows = jdbc.queryForList("""
                SELECT DISTINCT semester AS value
                FROM training_scores
                WHERE semester IS NOT NULL AND semester <> ''
                ORDER BY semester
                """);
        Set<String> schoolYears = new LinkedHashSet<>();
        for (Map<String, Object> row : schoolYearRows) {
            schoolYears.add(String.valueOf(row.get("value")));
        }
        int currentYear = LocalDateTime.now().getYear();
        for (int year = currentYear - 4; year <= currentYear + 1; year++) {
            schoolYears.add(year + "-" + (year + 1));
        }
        Set<String> semesters = new LinkedHashSet<>();
        semesters.add("HK1");
        semesters.add("HK2");
        for (Map<String, Object> row : semesterRows) {
            semesters.add(String.valueOf(row.get("value")));
        }
        Map<String, Object> result = new java.util.LinkedHashMap<>();
        result.put("schoolYears", schoolYears.stream().toList());
        result.put("semesters", semesters.stream().toList());
        return ApiResponse.ok(result);
    }

    @GetMapping("/training-scores/{id}/activities")
    public ApiResponse<List<Map<String, Object>>> listTrainingScoreActivities(@PathVariable Integer id) {
        if (jdbc.queryForObject("SELECT COUNT(*) FROM training_scores WHERE id = ?", Integer.class, id) == 0) {
            throw new ResourceNotFoundException("Không tìm thấy bảng điểm rèn luyện");
        }
        return ApiResponse.ok(jdbc.queryForList("""
                SELECT a.activity_name AS name, a.organizer, a.points,
                       a.occurred_at AS occurredAt, e.name AS eventName
                FROM training_score_activities a
                LEFT JOIN events e ON e.id = a.event_id
                WHERE a.training_score_id = ?
                ORDER BY a.occurred_at, a.id
                """, id));
    }

    @PostMapping("/training-scores/import")
    public ApiResponse<Map<String, Object>> importTrainingScores(
            @AuthenticationPrincipal AuthenticatedUser current,
            @RequestParam("eventId") Integer eventId,
            @RequestParam("file") MultipartFile file) {
        return ApiResponse.ok("Đã nhập danh sách điểm danh và cập nhật điểm rèn luyện",
                trainingScoreService.importAttendanceAndAwardScores(eventId, current.id(), file));
    }

    @GetMapping("/notifications")
    public ApiResponse<List<Map<String, Object>>> listNotificationBatches() {
        return ApiResponse.ok(jdbc.queryForList("""
                SELECT b.id, b.title, b.content, b.target_label AS target,
                       u.full_name AS senderName,
                       (SELECT GROUP_CONCAT(r.name ORDER BY r.name SEPARATOR ',')
                        FROM user_roles senderRole
                        JOIN roles r ON r.id = senderRole.role_id
                        WHERE senderRole.user_id = u.id) AS senderRoles,
                       b.sent_at AS sentAt, COUNT(DISTINCT n.id) AS recipientCount
                FROM admin_notification_batches b
                JOIN users u ON u.id = b.sender_id
                LEFT JOIN notifications n ON n.batch_id = b.id
                GROUP BY b.id, b.title, b.content, b.target_label, u.full_name, b.sent_at
                ORDER BY b.sent_at DESC
                """));
    }

    @PostMapping("/notifications")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<Map<String, Object>> sendNotification(@AuthenticationPrincipal AuthenticatedUser current,
                                                             @Valid @RequestBody SendAdminNotificationRequest request) {
        String targetLabel = targetLabel(request.target());
        String scopeLabel = request.scope().equals("FACULTY")
                ? request.facultyName() : request.scope().equals("ORGANIZER_UNIT") ? "Cấp CLB" : "Toàn hệ thống";
        if (request.scope().equals("FACULTY")
                && (request.facultyName() == null || request.facultyName().isBlank())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vui lòng chọn khoa nhận thông báo");
        }

        StringBuilder recipientsSql = new StringBuilder("SELECT DISTINCT u.id FROM users u");
        boolean needsRole = !request.target().equals("ALL") || request.scope().equals("ORGANIZER_UNIT");
        if (needsRole) {
            recipientsSql.append("""
                     JOIN user_roles ur ON ur.user_id = u.id
                     JOIN roles r ON r.id = ur.role_id
                    """);
        }
        if (request.scope().equals("FACULTY")) {
            recipientsSql.append(" JOIN students s ON s.user_id = u.id");
        }
        recipientsSql.append(" WHERE u.status = 'ACTIVE'");
        List<Object> params = new ArrayList<>();
        if (!request.target().equals("ALL")) {
            recipientsSql.append(" AND r.name = ?");
            params.add(request.target());
        }
        if (request.scope().equals("ORGANIZER_UNIT")) {
            recipientsSql.append(" AND r.name = 'ORGANIZER'");
        } else if (request.scope().equals("FACULTY")) {
            recipientsSql.append(" AND s.faculty_name = ?");
            params.add(request.facultyName().trim());
        }
        List<Integer> recipients = jdbc.queryForList(recipientsSql.toString(), Integer.class, params.toArray());
        if (recipients.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Không có tài khoản phù hợp để nhận thông báo");
        }

        String batchId = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO admin_notification_batches
                    (id, title, content, target_label, scope_label, sender_id)
                VALUES (?, ?, ?, ?, ?, ?)
                """, batchId, request.title().trim(), request.content().trim(),
                targetLabel, scopeLabel, current.id());
        List<Object[]> rows = recipients.stream()
                .map(userId -> new Object[] { batchId, userId, current.id(), request.title().trim(),
                        "ADMIN_NOTICE", request.content().trim() })
                .toList();
        jdbc.batchUpdate("""
                INSERT INTO notifications (batch_id, user_id, created_by, title, type, content)
                VALUES (?, ?, ?, ?, ?, ?)
                """, rows);

        return ApiResponse.created("Đã gửi thông báo", Map.of(
                "id", batchId, "title", request.title().trim(), "target", targetLabel,
                "scope", scopeLabel, "recipientCount", recipients.size()));
    }

    private Map<String, Object> findNews(Integer id) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT n.id, n.title, n.content AS body, n.cover_data AS image,
                       n.created_at AS createdAt, n.updated_at AS updatedAt, u.full_name AS author
                FROM admin_news n
                JOIN users u ON u.id = n.author_id
                WHERE n.id = ?
                """, id);
        if (rows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết");
        }
        return rows.get(0);
    }

    private static String targetLabel(String target) {
        return switch (target) {
            case "STUDENT" -> "Sinh viên";
            case "ORGANIZER" -> "Organizer";
            case "ADMIN" -> "Admin";
            default -> "Tất cả người dùng";
        };
    }
}
