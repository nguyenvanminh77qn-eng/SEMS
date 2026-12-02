package com.sems.service.authService;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * Giữ tạm thông tin đăng ký trong BỘ NHỚ cho tới khi email được xác thực bằng OTP.
 * Chưa xác thực thì không có dòng nào trong database; xác thực xong AuthService mới tạo tài khoản thật.
 * Dữ liệu mất khi khởi động lại backend (người dùng chỉ cần đăng ký lại) và tự dọn khi quá hạn.
 */
@Component
public class PendingRegistrationStore {

    /** Một đăng ký đang chờ xác thực. Các trường OTP được đọc/ghi trong khối synchronized(pending). */
    public static final class Pending {
        public final String email;
        public final String phone;
        public final String passwordHash;
        public final String fullName;
        public final String gender;
        public final String studentCode;
        public final String className;
        public final String facultyName;

        public String otpCode;
        public int attempts;
        public LocalDateTime otpExpiresAt;
        public LocalDateTime lastSentAt;
        public LocalDateTime dropAt;   // quá thời điểm này thì xóa hẳn khỏi bộ nhớ

        public Pending(String email, String phone, String passwordHash, String fullName, String gender,
                       String studentCode, String className, String facultyName) {
            this.email = email;
            this.phone = phone;
            this.passwordHash = passwordHash;
            this.fullName = fullName;
            this.gender = gender;
            this.studentCode = studentCode;
            this.className = className;
            this.facultyName = facultyName;
        }
    }

    private final Map<String, Pending> byEmail = new ConcurrentHashMap<>();

    public Pending get(String email) {
        if (email == null) return null;
        Pending p = byEmail.get(email);
        if (p != null && p.dropAt.isBefore(LocalDateTime.now())) {
            byEmail.remove(email, p);
            return null;
        }
        return p;
    }

    public void put(Pending p) {
        purgeExpired();
        byEmail.put(p.email, p);
    }

    public void remove(Pending p) {
        byEmail.remove(p.email, p);
    }

    private void purgeExpired() {
        LocalDateTime now = LocalDateTime.now();
        byEmail.values().removeIf(x -> x.dropAt.isBefore(now));
    }
}
