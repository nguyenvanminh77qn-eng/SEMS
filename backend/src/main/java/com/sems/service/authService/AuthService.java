package com.sems.service.authService;

import java.time.Duration;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sems.dto.authDTO.AuthResponse;
import com.sems.dto.authDTO.ChangePasswordRequest;
import com.sems.dto.authDTO.ForgotPasswordRequest;
import com.sems.dto.authDTO.RegisterRequest;
import com.sems.dto.authDTO.RequestTemporaryPasswordRequest;
import com.sems.dto.authDTO.UpdateProfileRequest;
import com.sems.dto.authDTO.ResendOtpRequest;
import com.sems.dto.authDTO.ResetPasswordRequest;
import com.sems.dto.authDTO.UserResponse;
import com.sems.dto.authDTO.VerifyEmailRequest;
import com.sems.dto.adminDTO.CreateAdminAccountRequest;
import com.sems.dto.adminDTO.UpdateAdminAccountRequest;
import com.sems.dto.adminDTO.UpdateAdminAccountStatusRequest;
import com.sems.entity.OtpPurpose;
import com.sems.entity.RefreshToken;
import com.sems.entity.Role;
import com.sems.entity.RoleName;
import com.sems.entity.TokenStatus;
import com.sems.entity.User;
import com.sems.entity.UserRole;
import com.sems.entity.UserStatus;
import com.sems.repository.authRepository.RefreshTokenRepository;
import com.sems.repository.authRepository.RoleRepository;
import com.sems.repository.authRepository.UserRepository;
import com.sems.repository.authRepository.UserRoleRepository;
import com.sems.common.exception.BusinessException;
import com.sems.common.exception.DuplicateResourceException;
import com.sems.config.AppProperties;
import com.sems.security.JwtService;

/**
 * Nghiệp vụ tài khoản: đăng ký, đăng nhập, token, OTP, quên/đổi mật khẩu.
 *
 * Lưu ý noRollbackFor = BusinessException: các hàm bên dưới vừa ghi (tăng số lần đăng nhập sai,
 * số lần nhập sai OTP...) vừa ném lỗi nghiệp vụ. Nếu để mặc định thì giao dịch bị rollback
 * và các bộ đếm chống dò mật khẩu/OTP không bao giờ được lưu.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final OtpService otpService;
    private final MailService mailService;
    private final PendingRegistrationStore pendingStore;
    private final StudentProfileWriter studentProfileWriter;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    // Băm giả để thời gian phản hồi khi email không tồn tại gần bằng khi email tồn tại (chống dò email qua độ trễ).
    private final String dummyHash;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String TEMP_PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    private static final String TEMP_PASSWORD_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    private static final long TEMP_PASSWORD_VALID_HOURS = 24;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       UserRoleRepository userRoleRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       OtpService otpService,
                       MailService mailService,
                       PendingRegistrationStore pendingStore,
                       StudentProfileWriter studentProfileWriter,
                       JwtService jwtService,
                       PasswordEncoder passwordEncoder,
                       AppProperties props) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userRoleRepository = userRoleRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.otpService = otpService;
        this.mailService = mailService;
        this.pendingStore = pendingStore;
        this.studentProfileWriter = studentProfileWriter;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.props = props;
        this.dummyHash = passwordEncoder.encode("sems-dummy-password");
    }

    @Transactional
    public UserResponse createAdminAccount(Integer adminId, CreateAdminAccountRequest req) {
        String email = normalizeEmail(req.email());
        String studentCode = req.studentCode().trim();

        if (!SchoolEmailPolicy.isStudentAddress(email, studentCode)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Validation failed",
                    Map.of("email", "Email trường phải khớp mã sinh viên và có tên miền @st.qnu.edu.vn"));
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email này đã được đăng ký");
        }
        if (studentProfileWriter.existsByStudentCode(studentCode)) {
            throw new DuplicateResourceException("Mã sinh viên này đã có tài khoản");
        }
        if (!RoleName.STUDENT.equals(req.role()) && !RoleName.ORGANIZER.equals(req.role())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vai trò không hợp lệ");
        }

        String roleName = req.role();
        Role role = roleRepository.findByName(roleName).orElseThrow(() ->
                new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Chưa khởi tạo vai trò " + roleName + " trong database"));
        String temporaryPassword = generateTemporaryPassword();

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user.setFullName(req.fullName().trim());
        user.setStatus(UserStatus.ACTIVE);
        user.setEmailVerified(true);
        user.setTemporaryPasswordExpiresAt(LocalDateTime.now().plusHours(TEMP_PASSWORD_VALID_HOURS));
        userRepository.save(user);

        userRoleRepository.save(new UserRole(user, role, adminId));
        studentProfileWriter.insert(user.getId(), studentCode, user.getFullName(),
                null, req.facultyName(), null, email);
        mailService.sendTemporaryPassword(email, user.getFullName(), temporaryPassword, TEMP_PASSWORD_VALID_HOURS);

        return toResponse(user, List.of(roleName));
    }

    @Transactional
    public UserResponse updateAdminAccount(Integer adminId, Integer userId, UpdateAdminAccountRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        ensureNotAdmin(userId);

        Map<String, Object> studentProfile = studentProfileWriter.findByUserId(userId);
        if (studentProfile == null || studentProfile.get("student_code") == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Tài khoản không có hồ sơ sinh viên nên không thể cập nhật theo luồng này");
        }
        String studentCode = String.valueOf(studentProfile.get("student_code"));
        String email = normalizeEmail(req.email());
        if (!SchoolEmailPolicy.isStudentAddress(email, studentCode)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Email phải khớp mã sinh viên và có tên miền @st.qnu.edu.vn");
        }
        userRepository.findByEmailIgnoreCase(email)
                .filter(existing -> !userId.equals(existing.getId()))
                .ifPresent(existing -> {
                    throw new DuplicateResourceException("Email này đã được tài khoản khác sử dụng");
                });
        if (!RoleName.STUDENT.equals(req.role()) && !RoleName.ORGANIZER.equals(req.role())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vai trò không hợp lệ");
        }
        Role role = roleRepository.findByName(req.role()).orElseThrow(() ->
                new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Chưa khởi tạo vai trò " + req.role() + " trong database"));

        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        userRepository.save(user);
        studentProfileWriter.updateAccountDetails(userId, user.getFullName(), email, blankToNull(req.facultyName()));
        userRoleRepository.deleteAllByUser_Id(userId);
        userRoleRepository.save(new UserRole(user, role, adminId));

        return toResponse(user, userRoleRepository.findRoleNamesByUserId(userId));
    }

    @Transactional
    public UserResponse updateAdminAccountStatus(Integer userId, UpdateAdminAccountStatusRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        ensureNotAdmin(userId);
        if (!UserStatus.ACTIVE.equals(req.status()) && !UserStatus.LOCKED.equals(req.status())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Trạng thái tài khoản không hợp lệ");
        }

        user.setStatus(req.status());
        refreshTokenRepository.revokeAllActive(userId, LocalDateTime.now());
        return toResponse(user, userRoleRepository.findRoleNamesByUserId(userId));
    }

    private void ensureNotAdmin(Integer userId) {
        if (userRoleRepository.findRoleNamesByUserId(userId).contains(RoleName.ADMIN)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Không thể chỉnh sửa tài khoản Admin");
        }
    }

    private static String generateTemporaryPassword() {
        char[] password = new char[16];
        password[0] = TEMP_PASSWORD_LETTERS.charAt(RANDOM.nextInt(TEMP_PASSWORD_LETTERS.length()));
        password[1] = "23456789".charAt(RANDOM.nextInt(8));
        for (int i = 2; i < password.length; i++) {
            password[i] = TEMP_PASSWORD_CHARS.charAt(RANDOM.nextInt(TEMP_PASSWORD_CHARS.length()));
        }
        for (int i = password.length - 1; i > 1; i--) {
            int j = 2 + RANDOM.nextInt(i - 1);
            char current = password[i];
            password[i] = password[j];
            password[j] = current;
        }
        return new String(password);
    }

    // ------------------------------------------------------------------ Đăng ký / xác thực email

    /** Email đã đăng ký chưa: chỉ tính tài khoản ĐÃ xác thực; tài khoản chưa xác thực coi như chưa đăng ký. */
    @Transactional(readOnly = true)
    public boolean emailExists(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) return false;
        return userRepository.findByEmailIgnoreCase(normalizeEmail(rawEmail))
                .map(User::isEmailVerified)
                .orElse(false);
    }

    /** Xóa tài khoản chưa xác thực (hồ sơ, vai trò, OTP, token xóa theo qua ON DELETE CASCADE). Tài khoản đã xác thực thì giữ nguyên. */
    private void purgeIfUnverified(User user) {
        if (user != null && !user.isEmailVerified()) {
            userRepository.delete(user);
            userRepository.flush();
        }
    }

    @Transactional
    public UserResponse register(RegisterRequest req) {
        String email = normalizeEmail(req.email());
        String phone = blankToNull(req.phone());
        String studentCode = req.studentCode().trim();

        if (!SchoolEmailPolicy.isStudentAddress(email, studentCode)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Validation failed",
                    Map.of("email", "Email trường phải khớp mã sinh viên và có tên miền @st.qnu.edu.vn"));
        }

        // Tài khoản chưa xác thực email coi như chưa đăng ký: dọn đi để đăng ký lại từ đầu
        purgeIfUnverified(userRepository.findByEmailIgnoreCase(email).orElse(null));
        if (phone != null) purgeIfUnverified(userRepository.findByPhone(phone).orElse(null));
        Integer codeOwnerId = studentProfileWriter.findUserIdByStudentCode(studentCode);
        if (codeOwnerId != null) purgeIfUnverified(userRepository.findById(codeOwnerId).orElse(null));

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException(
                    "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng chức năng quên mật khẩu");
        }
        if (phone != null && userRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("Số điện thoại này đã được sử dụng");
        }
        if (studentProfileWriter.existsByStudentCode(studentCode)) {
            throw new DuplicateResourceException("Mã sinh viên này đã có tài khoản");
        }

        // Chưa lưu vào database: giữ tạm trong bộ nhớ, chỉ tạo tài khoản thật sau khi xác thực OTP
        PendingRegistrationStore.Pending old = pendingStore.get(email);
        if (old != null) {
            synchronized (old) { checkResendCooldown(old); }
        }
        PendingRegistrationStore.Pending p = new PendingRegistrationStore.Pending(
                email, phone, passwordEncoder.encode(req.password()), req.fullName().trim(),
                blankToNull(req.gender()), studentCode, blankToNull(req.className()), blankToNull(req.facultyName()));
        issuePendingOtp(p);   // gửi mail trước; gửi lỗi thì không lưu gì cả
        pendingStore.put(p);

        return new UserResponse(null, email, phone, p.fullName, p.gender, null, UserStatus.ACTIVE, false,
                List.of(RoleName.STUDENT), null, null, studentCode, p.className, p.facultyName);
    }

    /** Sinh OTP mới cho đăng ký đang chờ và gửi mail. */
    private void issuePendingOtp(PendingRegistrationStore.Pending p) {
        LocalDateTime now = LocalDateTime.now();
        long ttl = props.otp().ttlMinutes();
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        mailService.sendOtp(p.email, code, OtpPurpose.VERIFY_EMAIL, ttl);
        synchronized (p) {
            p.otpCode = code;
            p.attempts = 0;
            p.otpExpiresAt = now.plusMinutes(ttl);
            p.lastSentAt = now;
            p.dropAt = now.plusMinutes(ttl + 30);
        }
    }

    private void checkResendCooldown(PendingRegistrationStore.Pending p) {
        LocalDateTime nextAllowed = p.lastSentAt.plusSeconds(props.otp().resendSeconds());
        LocalDateTime now = LocalDateTime.now();
        if (nextAllowed.isAfter(now)) {
            long wait = Math.max(1, Duration.between(now, nextAllowed).toSeconds());
            throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS,
                    "Vui lòng đợi " + wait + " giây trước khi yêu cầu mã mới");
        }
    }

    /** Kiểm tra OTP của đăng ký đang chờ; đúng thì tạo tài khoản thật (đã xác thực) trong database. */
    private void completePendingRegistration(PendingRegistrationStore.Pending p, String code) {
        synchronized (p) {
            LocalDateTime now = LocalDateTime.now();
            int max = props.otp().maxAttempts();
            if (p.otpExpiresAt.isBefore(now)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Mã OTP đã hết hạn. Vui lòng gửi lại mã mới");
            }
            if (p.attempts >= max) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Bạn đã nhập sai quá nhiều lần. Vui lòng gửi lại mã mới");
            }
            boolean match = code != null && MessageDigest.isEqual(
                    p.otpCode.getBytes(StandardCharsets.UTF_8), code.getBytes(StandardCharsets.UTF_8));
            if (!match) {
                p.attempts++;
                int left = max - p.attempts;
                if (left <= 0) {
                    throw new BusinessException(HttpStatus.BAD_REQUEST, "Bạn đã nhập sai quá nhiều lần. Vui lòng gửi lại mã mới");
                }
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Mã OTP không đúng. Còn " + left + " lần thử");
            }

            // Kiểm tra trùng lần cuối: trong lúc chờ OTP có thể đã có người khác dùng email/SĐT/mã sinh viên này
            if (userRepository.existsByEmailIgnoreCase(p.email)
                    || (p.phone != null && userRepository.existsByPhone(p.phone))
                    || studentProfileWriter.existsByStudentCode(p.studentCode)) {
                pendingStore.remove(p);
                throw new DuplicateResourceException(
                        "Email, số điện thoại hoặc mã sinh viên này vừa được dùng để đăng ký. Vui lòng đăng ký lại");
            }

            Role studentRole = roleRepository.findByName(RoleName.STUDENT).orElseThrow(() ->
                    new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Chưa khởi tạo vai trò STUDENT trong database"));

            User user = new User();
            user.setEmail(p.email);
            user.setPhone(p.phone);
            user.setPasswordHash(p.passwordHash);
            user.setFullName(p.fullName);
            user.setGender(p.gender);
            user.setStatus(UserStatus.ACTIVE);
            user.setEmailVerified(true);
            userRepository.save(user);

            userRoleRepository.save(new UserRole(user, studentRole, null));
            studentProfileWriter.insert(user.getId(), p.studentCode, user.getFullName(),
                    p.className, p.facultyName, p.phone, p.email);
            pendingStore.remove(p);
        }
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public void verifyEmail(VerifyEmailRequest req) {
        PendingRegistrationStore.Pending pending = pendingStore.get(normalizeEmail(req.email()));
        if (pending != null) {
            completePendingRegistration(pending, req.otp());
            return;
        }
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(req.email()))
                .orElseThrow(AuthService::invalidOtp);
        if (user.isEmailVerified()) {
            return;
        }
        otpService.verify(user, OtpPurpose.VERIFY_EMAIL, req.otp());
        user.setEmailVerified(true);
    }

    /** Luôn trả thành công dù email có tồn tại hay không, để không lộ email nào đã đăng ký. */
    @Transactional
    public void resendOtp(ResendOtpRequest req) {
        OtpPurpose purpose = req.purpose() == null ? OtpPurpose.VERIFY_EMAIL : req.purpose();
        if (purpose == OtpPurpose.VERIFY_EMAIL) {
            PendingRegistrationStore.Pending pending = pendingStore.get(normalizeEmail(req.email()));
            if (pending != null) {
                synchronized (pending) { checkResendCooldown(pending); }
                issuePendingOtp(pending);
                return;
            }
        }
        userRepository.findByEmailIgnoreCase(normalizeEmail(req.email()))
                .filter(u -> UserStatus.ACTIVE.equals(u.getStatus()))
                .filter(u -> purpose == OtpPurpose.RESET_PASSWORD || !u.isEmailVerified())
                .ifPresent(u -> otpService.issue(u, purpose));
    }

    /** Không tiết lộ tài khoản tồn tại; chỉ cấp lại khi mật khẩu tạm thời đã hết hạn. */
    @Transactional
    public void requestTemporaryPassword(RequestTemporaryPasswordRequest req) {
        userRepository.findByEmailIgnoreCase(normalizeEmail(req.email()))
                .filter(user -> UserStatus.ACTIVE.equals(user.getStatus()))
                .filter(user -> user.getTemporaryPasswordExpiresAt() != null
                        && !user.getTemporaryPasswordExpiresAt().isAfter(LocalDateTime.now()))
                .filter(user -> SchoolEmailPolicy.isStudentAddress(user.getEmail(), req.studentCode())
                        || userRoleRepository.existsByUser_IdAndAssignerIdIsNotNull(user.getId()))
                .filter(user -> studentProfileWriter.hasStudentCode(user.getId(), req.studentCode().trim()))
                .ifPresent(user -> {
                    String temporaryPassword = generateTemporaryPassword();
                    user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
                    user.setTemporaryPasswordExpiresAt(LocalDateTime.now().plusHours(TEMP_PASSWORD_VALID_HOURS));
                    user.setFailedLoginCount(0);
                    user.setLockedUntil(null);
                    refreshTokenRepository.revokeAllActive(user.getId(), LocalDateTime.now());
                    mailService.sendTemporaryPassword(
                            user.getEmail(), user.getFullName(), temporaryPassword, TEMP_PASSWORD_VALID_HOURS);
                });
    }

    // ------------------------------------------------------------------ Đăng nhập / token

    @Transactional(noRollbackFor = BusinessException.class)
    public AuthResponse login(String rawEmail, String password, String ip, String device) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(rawEmail)).orElse(null);
        if (user == null) {
            passwordEncoder.matches(password, dummyHash);
            throw invalidCredentials(null);
        }

        LocalDateTime now = LocalDateTime.now();
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(now)) {
            throw lockedException(Duration.between(now, user.getLockedUntil()).toSeconds());
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            int fails = user.getFailedLoginCount() + 1;
            int max = props.login().maxFailures();
            if (fails >= max) {
                user.setFailedLoginCount(0);
                user.setLockedUntil(now.plusMinutes(props.login().lockMinutes()));
                throw lockedException(props.login().lockMinutes() * 60);
            }
            user.setFailedLoginCount(fails);
            throw invalidCredentials(max - fails);
        }

        // Kiểm tra trạng thái sau khi mật khẩu đúng để người lạ không dò được tình trạng tài khoản.
        if (!UserStatus.ACTIVE.equals(user.getStatus())) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Tài khoản đã bị khóa hoặc vô hiệu hóa. Vui lòng liên hệ quản trị viên");
        }
        if (!user.isEmailVerified()) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Email chưa được xác thực",
                    Map.of("errorCode", "EMAIL_NOT_VERIFIED"));
        }
        if (user.getTemporaryPasswordExpiresAt() != null
                && !user.getTemporaryPasswordExpiresAt().isAfter(now)) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Mật khẩu tạm thời đã hết hạn. Vui lòng yêu cầu cấp mật khẩu mới");
        }

        user.setFailedLoginCount(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(now);
        return issueTokens(user, ip, device);
    }

    /** Xoay vòng refresh token: token cũ bị thu hồi ngay khi đổi lấy cặp token mới. */
    @Transactional(noRollbackFor = BusinessException.class)
    public AuthResponse refresh(String rawRefreshToken, String ip, String device) {
        RefreshToken token = refreshTokenRepository.findByTokenHash(TokenHasher.sha256Hex(rawRefreshToken))
                .orElseThrow(AuthService::invalidRefreshToken);
        LocalDateTime now = LocalDateTime.now();

        User user = userRepository.findById(token.getUserId()).orElseThrow(AuthService::invalidRefreshToken);
        if (UserStatus.LOCKED.equals(user.getStatus())) {
            token.setStatus(TokenStatus.REVOKED);
            token.setRevokedAt(now);
            throw new BusinessException(HttpStatus.LOCKED,
                    "Tài khoản của bạn đã bị khóa bởi quản trị viên. Vui lòng đăng nhập lại.",
                    Map.of("errorCode", "ACCOUNT_LOCKED"));
        }
        if (!TokenStatus.ACTIVE.equals(token.getStatus())) {
            throw invalidRefreshToken();
        }
        if (token.getExpiresAt().isBefore(now)) {
            token.setStatus(TokenStatus.EXPIRED);
            throw invalidRefreshToken();
        }
        if (!UserStatus.ACTIVE.equals(user.getStatus())) {
            token.setStatus(TokenStatus.REVOKED);
            token.setRevokedAt(now);
            throw new BusinessException(HttpStatus.FORBIDDEN, "Tài khoản đã bị khóa hoặc vô hiệu hóa");
        }

        token.setStatus(TokenStatus.REVOKED);
        token.setRevokedAt(now);
        return issueTokens(user, ip, device);
    }

    /** Đăng xuất: thu hồi refresh token. Idempotent, token không tồn tại cũng coi như thành công. */
    @Transactional
    public void logout(String rawRefreshToken) {
        refreshTokenRepository.findByTokenHash(TokenHasher.sha256Hex(rawRefreshToken))
                .filter(t -> TokenStatus.ACTIVE.equals(t.getStatus()))
                .ifPresent(t -> {
                    t.setStatus(TokenStatus.REVOKED);
                    t.setRevokedAt(LocalDateTime.now());
                });
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Integer userId) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new BusinessException(HttpStatus.UNAUTHORIZED, "Tài khoản không còn tồn tại"));
        return toResponse(user, userRoleRepository.findRoleNamesByUserId(userId));
    }

    /** Cập nhật hồ sơ của chính mình. Email không đổi qua đây; mã sinh viên đổi được nhưng không được trùng. */
    @Transactional
    public UserResponse updateProfile(Integer userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new BusinessException(HttpStatus.UNAUTHORIZED, "Tài khoản không còn tồn tại"));
        String phone = blankToNull(req.phone());
        if (phone != null && !phone.equals(user.getPhone()) && userRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("Số điện thoại này đã được sử dụng");
        }
        user.setFullName(req.fullName().trim());
        user.setPhone(phone);
        user.setGender(blankToNull(req.gender()));
        String newCode = blankToNull(req.studentCode());
        Map<String, Object> current = studentProfileWriter.findByUserId(userId);
        if (current != null && newCode != null && !newCode.equals(current.get("student_code"))) {
            if (studentProfileWriter.existsByStudentCode(newCode)) {
                throw new DuplicateResourceException("Mã sinh viên này đã có tài khoản");
            }
            studentProfileWriter.updateStudentCode(userId, newCode);
        }
        studentProfileWriter.updateProfile(userId, user.getFullName(),
                blankToNull(req.className()), blankToNull(req.facultyName()), phone);
        return toResponse(user, userRoleRepository.findRoleNamesByUserId(userId));
    }

    // ------------------------------------------------------------------ Quên / đặt lại / đổi mật khẩu

    /** Luôn trả thành công dù email có tồn tại hay không. */
    @Transactional
    public void forgotPassword(ForgotPasswordRequest req) {
        userRepository.findByEmailIgnoreCase(normalizeEmail(req.email()))
                .filter(u -> UserStatus.ACTIVE.equals(u.getStatus()))
                .ifPresent(u -> otpService.issue(u, OtpPurpose.RESET_PASSWORD));
    }

    /** Bước "xác nhận OTP" trước khi nhập mật khẩu mới: chỉ kiểm tra mã, chưa tiêu thụ. */
    @Transactional(noRollbackFor = BusinessException.class)
    public void checkResetOtp(VerifyEmailRequest req) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(req.email()))
                .orElseThrow(AuthService::invalidOtp);
        otpService.check(user, OtpPurpose.RESET_PASSWORD, req.otp());
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(req.email()))
                .orElseThrow(AuthService::invalidOtp);
        otpService.verify(user, OtpPurpose.RESET_PASSWORD, req.otp());

        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setTemporaryPasswordExpiresAt(null);
        user.setEmailVerified(true);   // đã chứng minh sở hữu email bằng OTP
        user.setFailedLoginCount(0);
        user.setLockedUntil(null);
        refreshTokenRepository.revokeAllActive(user.getId(), LocalDateTime.now());
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public AuthResponse changePassword(Integer userId, ChangePasswordRequest req, String ip, String device) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new BusinessException(HttpStatus.UNAUTHORIZED, "Tài khoản không còn tồn tại"));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Validation failed",
                    Map.of("currentPassword", "Mật khẩu hiện tại không đúng"));
        }
        if (passwordEncoder.matches(req.newPassword(), user.getPasswordHash())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Validation failed",
                    Map.of("newPassword", "Mật khẩu mới phải khác mật khẩu hiện tại"));
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setTemporaryPasswordExpiresAt(null);
        // Thu hồi mọi phiên cũ (mọi thiết bị) rồi cấp cặp token mới cho thiết bị đang đổi mật khẩu,
        // để người dùng không bị đăng xuất ngay sau khi đổi.
        refreshTokenRepository.revokeAllActive(userId, LocalDateTime.now());
        return issueTokens(user, ip, device);
    }

    // ------------------------------------------------------------------ nội bộ

    private AuthResponse issueTokens(User user, String ip, String device) {
        List<String> roles = userRoleRepository.findRoleNamesByUserId(user.getId());
        String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail(), roles);

        String rawRefresh = TokenHasher.generateToken();
        RefreshToken refresh = new RefreshToken();
        refresh.setUserId(user.getId());
        refresh.setTokenHash(TokenHasher.sha256Hex(rawRefresh));
        refresh.setExpiresAt(LocalDateTime.now().plusDays(props.jwt().refreshTokenDays()));
        refresh.setIpAddress(truncate(ip, 45));
        refresh.setDeviceInfo(truncate(device, 255));
        refreshTokenRepository.save(refresh);

        return new AuthResponse(accessToken, rawRefresh, "Bearer", jwtService.accessTokenTtlSeconds(),
                toResponse(user, roles));
    }

    /** Gộp thông tin tài khoản với hồ sơ sinh viên (nếu có). */
    private UserResponse toResponse(User user, List<String> roles) {
        Map<String, Object> st = studentProfileWriter.findByUserId(user.getId());
        if (st == null) {
            return UserResponse.from(user, roles);
        }
        return UserResponse.from(user, roles,
                (String) st.get("student_code"), (String) st.get("class_name"), (String) st.get("faculty_name"));
    }

    private static BusinessException invalidCredentials(Integer attemptsLeft) {
        String hint = (attemptsLeft != null && attemptsLeft <= 2) ? ". Còn " + attemptsLeft + " lần thử" : "";
        return new BusinessException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng" + hint);
    }

    private static BusinessException lockedException(long seconds) {
        long minutes = Math.max(1, (seconds + 59) / 60);
        return new BusinessException(HttpStatus.TOO_MANY_REQUESTS,
                "Bạn nhập sai quá nhiều lần. Vui lòng thử lại sau " + minutes + " phút");
    }

    private static BusinessException invalidOtp() {
        return new BusinessException(HttpStatus.BAD_REQUEST, "Mã OTP không hợp lệ hoặc đã hết hạn");
    }

    private static BusinessException invalidRefreshToken() {
        return new BusinessException(HttpStatus.UNAUTHORIZED, "Refresh token không hợp lệ hoặc đã hết hạn");
    }

    private static String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    private static String truncate(String value, int max) {
        return (value == null || value.length() <= max) ? value : value.substring(0, max);
    }
}
