package com.sems.controller;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.sems.common.exception.BusinessException;
import com.sems.common.response.ApiResponse;
import com.sems.common.util.JdbcValues;
import com.sems.security.AuthenticatedUser;
import com.sems.service.EvidenceStorageService;

@RestController
@RequestMapping("/api/v1/student/attendance")
@PreAuthorize("hasRole('STUDENT')")
public class StudentAttendanceController {

    private final JdbcTemplate jdbc;
    private final EvidenceStorageService evidenceStorageService;

    public StudentAttendanceController(JdbcTemplate jdbc, EvidenceStorageService evidenceStorageService) {
        this.jdbc = jdbc;
        this.evidenceStorageService = evidenceStorageService;
    }

    public record AttendanceItem(
            Integer eventId,
            String status,
            String method,
            String checkedInAt,
            String evidenceUrl
    ) {}

    @GetMapping
    public ApiResponse<List<AttendanceItem>> myAttendance(@AuthenticationPrincipal AuthenticatedUser user) {
        List<AttendanceItem> rows = jdbc.query("""
                SELECT er.event_id,
                       ar.status,
                       ar.method,
                       ar.checked_in_at,
                       COALESCE(ar.evidence_url, '') AS evidence_url
                FROM attendance_records ar
                JOIN event_registrations er ON er.id = ar.registration_id
                JOIN students s ON s.id = er.student_id
                WHERE s.user_id = ? AND er.cancelled_at IS NULL
                ORDER BY ar.checked_in_at DESC
                """, (rs, rowNum) -> {
            Timestamp checkedIn = rs.getTimestamp("checked_in_at");
            return new AttendanceItem(
                    rs.getInt("event_id"),
                    rs.getString("status"),
                    rs.getString("method"),
                    checkedIn != null ? checkedIn.toLocalDateTime().toString() : null,
                    rs.getString("evidence_url")
            );
        }, user.id());
        return ApiResponse.ok(rows);
    }

    @PostMapping(value = "/qr-checkin", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ApiResponse<AttendanceItem> qrCheckin(@AuthenticationPrincipal AuthenticatedUser user,
                                                 @RequestParam(value = "eventId", required = false) Integer eventId,
                                                 @RequestParam("token") String token,
                                                 @RequestParam("evidence") MultipartFile evidence) {
        String cleanToken = token == null ? "" : token.trim();
        if (cleanToken.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Thiếu mã QR điểm danh");
        }
        List<Map<String, Object>> tokenRows = jdbc.queryForList("""
                SELECT t.id AS token_id, t.event_id, t.status AS token_status, t.expires_at,
                       e.name AS event_name, e.status AS event_status, e.start_time, e.end_time
                FROM attendance_qr_tokens t
                JOIN events e ON e.id = t.event_id
                WHERE t.token = ?
                LIMIT 1
                """, cleanToken);
        if (tokenRows.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Mã QR không hợp lệ hoặc không thuộc sự kiện trong hệ thống");
        }
        Map<String, Object> tokenRow = tokenRows.get(0);
        int qrEventId = ((Number) tokenRow.get("event_id")).intValue();
        if (eventId != null && eventId != qrEventId) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Mã QR này thuộc sự kiện “" + tokenRow.get("event_name") + "”. Hãy chọn đúng sự kiện rồi quét lại");
        }
        if (!"ACTIVE".equalsIgnoreCase(String.valueOf(tokenRow.get("token_status")))) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Mã QR đã hết hiệu lực. Hãy nhờ người quản lý làm mới mã QR");
        }
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = JdbcValues.toLocalDateTime(tokenRow.get("expires_at"));
        if (now.isAfter(expiresAt)) {
            jdbc.update("UPDATE attendance_qr_tokens SET status = 'EXPIRED' WHERE id = ?", tokenRow.get("token_id"));
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Mã QR đã hết hạn. Hãy nhờ người quản lý làm mới mã QR rồi quét lại");
        }
        if (!"PUBLISHED".equalsIgnoreCase(String.valueOf(tokenRow.get("event_status")))) {
            throw new BusinessException(HttpStatus.CONFLICT, "Sự kiện hiện không mở điểm danh");
        }
        LocalDateTime start = JdbcValues.toLocalDateTime(tokenRow.get("start_time"));
        LocalDateTime end = JdbcValues.toLocalDateTime(tokenRow.get("end_time"));
        if (now.isBefore(start) || now.isAfter(end)) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Hiện chưa đến hoặc đã qua thời gian điểm danh của sự kiện này");
        }

        List<Map<String, Object>> regRows = jdbc.queryForList("""
                SELECT er.id AS registration_id
                FROM event_registrations er
                JOIN students s ON s.id = er.student_id
                WHERE s.user_id = ? AND er.event_id = ? AND er.cancelled_at IS NULL
                LIMIT 1
                """, user.id(), qrEventId);
        if (regRows.isEmpty()) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Bạn chưa đăng ký sự kiện “" + tokenRow.get("event_name") + "” nên không thể điểm danh");
        }
        int registrationId = ((Number) regRows.get(0).get("registration_id")).intValue();

        List<Map<String, Object>> existingAttendance = jdbc.queryForList("""
                SELECT status
                FROM attendance_records
                WHERE registration_id = ?
                LIMIT 1
                """, registrationId);
        if (!existingAttendance.isEmpty()) {
            String existingStatus = String.valueOf(existingAttendance.get(0).get("status"));
            if ("PRESENT".equalsIgnoreCase(existingStatus) || "LATE".equalsIgnoreCase(existingStatus)) {
                throw new BusinessException(HttpStatus.CONFLICT, "Bạn đã điểm danh sự kiện này rồi");
            }
        }

        String evidenceUrl = evidenceStorageService.saveEvidenceImage(evidence);
        String attendanceStatus = now.isAfter(start.plusMinutes(15)) ? "LATE" : "PRESENT";
        jdbc.update("""
                INSERT INTO attendance_records
                    (registration_id, status, method, qr_token_id, evidence_url, checked_in_at, marked_by)
                VALUES (?, ?, 'QR', ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    status = VALUES(status),
                    method = 'QR',
                    qr_token_id = VALUES(qr_token_id),
                    evidence_url = VALUES(evidence_url),
                    checked_in_at = VALUES(checked_in_at),
                    marked_by = VALUES(marked_by)
                """, registrationId, attendanceStatus, tokenRow.get("token_id"), evidenceUrl, now, user.id());

        return ApiResponse.ok("Điểm danh thành công",
                new AttendanceItem(qrEventId, attendanceStatus, "QR", now.toString(), evidenceUrl));
    }
}
