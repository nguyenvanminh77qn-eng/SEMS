package com.sems.controller.adminController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.response.ApiResponse;
import com.sems.dto.adminDTO.CreateAdminAccountRequest;
import com.sems.dto.adminDTO.UpdateAdminAccountRequest;
import com.sems.dto.adminDTO.UpdateAdminAccountStatusRequest;
import com.sems.dto.authDTO.UserResponse;
import com.sems.common.exception.BusinessException;
import com.sems.common.exception.ResourceNotFoundException;
import com.sems.security.AuthenticatedUser;
import com.sems.service.authService.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/users")
public class AdminUserController {

    private final AuthService authService;
    private final JdbcTemplate jdbc;

    public AdminUserController(AuthService authService, JdbcTemplate jdbc) {
        this.authService = authService;
        this.jdbc = jdbc;
    }

    @GetMapping
    public ApiResponse<List<Map<String, Object>>> listAccounts() {
        return ApiResponse.ok(jdbc.queryForList("""
                SELECT u.id AS accountId, s.student_code AS studentCode,
                       u.full_name AS fullName, u.email, s.faculty_name AS facultyName,
                       u.status, GROUP_CONCAT(DISTINCT r.name ORDER BY r.name) AS roles
                FROM users u
                LEFT JOIN students s ON s.user_id = u.id
                LEFT JOIN user_roles ur ON ur.user_id = u.id
                LEFT JOIN roles r ON r.id = ur.role_id
                WHERE u.status <> 'DELETED'
                GROUP BY u.id, s.student_code, u.full_name, u.email, s.faculty_name, u.status
                ORDER BY u.created_at DESC, u.id DESC
                """));
    }

    @GetMapping("/faculties")
    public ApiResponse<List<String>> listFaculties() {
        return ApiResponse.ok(jdbc.queryForList("""
                SELECT DISTINCT TRIM(faculty_name)
                FROM students
                WHERE faculty_name IS NOT NULL AND TRIM(faculty_name) <> ''
                ORDER BY TRIM(faculty_name)
                """, String.class));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UserResponse> createAccount(@AuthenticationPrincipal AuthenticatedUser current,
                                                   @Valid @RequestBody CreateAdminAccountRequest request) {
        return ApiResponse.created("Đã tạo tài khoản và gửi mật khẩu tạm thời qua email",
                authService.createAdminAccount(current.id(), request));
    }

    @PatchMapping("/{id}")
    @Transactional
    public ApiResponse<Map<String, Object>> updateAccount(@PathVariable Integer id,
                                                          @AuthenticationPrincipal AuthenticatedUser current,
                                                          @Valid @RequestBody UpdateAdminAccountRequest request) {
        authService.updateAdminAccount(current.id(), id, request);
        return ApiResponse.ok("Đã cập nhật tài khoản", accountById(id));
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public ApiResponse<Map<String, Object>> updateAccountStatus(
            @PathVariable Integer id, @Valid @RequestBody UpdateAdminAccountStatusRequest request) {
        authService.updateAdminAccountStatus(id, request);
        return ApiResponse.ok("Đã cập nhật trạng thái tài khoản", accountById(id));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ApiResponse<Void> deleteAccount(@PathVariable Integer id) {
        ensureNonAdmin(id);
        int changed = jdbc.update("UPDATE users SET status = 'DELETED' WHERE id = ?", id);
        if (changed == 0) throw new ResourceNotFoundException("Không tìm thấy tài khoản");
        jdbc.update("UPDATE students SET status = 'DELETED' WHERE user_id = ?", id);
        jdbc.update("""
                UPDATE refresh_tokens SET status = 'REVOKED', revoked_at = ?
                WHERE user_id = ? AND status = 'ACTIVE'
                """, LocalDateTime.now(), id);
        return ApiResponse.ok("Đã vô hiệu hóa tài khoản", null);
    }

    private void ensureNonAdmin(Integer id) {
        Integer count = jdbc.queryForObject("""
                SELECT COUNT(*)
                FROM user_roles ur JOIN roles r ON r.id = ur.role_id
                WHERE ur.user_id = ? AND r.name = 'ADMIN'
                """, Integer.class, id);
        if (count == null || count == 0) return;
        throw new BusinessException(HttpStatus.FORBIDDEN, "Không thể khóa hoặc xóa tài khoản Admin");
    }

    private Map<String, Object> accountById(Integer id) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT u.id AS accountId, s.student_code AS studentCode,
                       u.full_name AS fullName, u.email, s.faculty_name AS facultyName,
                       u.status, GROUP_CONCAT(DISTINCT r.name ORDER BY r.name) AS roles
                FROM users u
                LEFT JOIN students s ON s.user_id = u.id
                LEFT JOIN user_roles ur ON ur.user_id = u.id
                LEFT JOIN roles r ON r.id = ur.role_id
                WHERE u.id = ?
                GROUP BY u.id, s.student_code, u.full_name, u.email, s.faculty_name, u.status
                """, id);
        if (rows.isEmpty()) throw new ResourceNotFoundException("Không tìm thấy tài khoản");
        return rows.get(0);
    }
}
