package com.sems.service.authService;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import com.sems.common.exception.BusinessException;
import com.sems.config.AppProperties;
import com.sems.dto.adminDTO.CreateAdminAccountRequest;
import com.sems.dto.adminDTO.UpdateAdminAccountRequest;
import com.sems.dto.adminDTO.UpdateAdminAccountStatusRequest;
import com.sems.dto.authDTO.ChangePasswordRequest;
import com.sems.dto.authDTO.RegisterRequest;
import com.sems.dto.authDTO.RequestTemporaryPasswordRequest;
import com.sems.dto.authDTO.ResetPasswordRequest;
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
import com.sems.security.JwtService;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private UserRoleRepository userRoleRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private OtpService otpService;
    @Mock private MailService mailService;
    @Mock private PendingRegistrationStore pendingStore;
    @Mock private StudentProfileWriter studentProfileWriter;
    @Mock private JwtService jwtService;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AppProperties props;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        when(passwordEncoder.encode(anyString())).thenAnswer(invocation -> "bcrypt:" + invocation.getArgument(0));
        authService = new AuthService(userRepository, roleRepository, userRoleRepository,
                refreshTokenRepository, otpService, mailService, pendingStore, studentProfileWriter,
                jwtService, passwordEncoder, props);
    }

    @Test
    void registerKeepsPendingOtpFlowWithoutPersistingUser() {
        String email = "student1234567890@st.qnu.edu.vn";
        when(userRepository.findByEmailIgnoreCase(email)).thenReturn(Optional.empty());
        when(studentProfileWriter.findUserIdByStudentCode("1234567890")).thenReturn(null);
        when(props.otp()).thenReturn(new AppProperties.Otp(10, 5, 30));

        authService.register(new RegisterRequest(email, "Password123", "Student Name",
                "1234567890", "CS1", "Khoa Công nghệ thông tin", null, null));

        ArgumentCaptor<PendingRegistrationStore.Pending> pending =
                ArgumentCaptor.forClass(PendingRegistrationStore.Pending.class);
        verify(pendingStore).put(pending.capture());
        assertEquals("bcrypt:Password123", pending.getValue().passwordHash);
        verify(mailService).sendOtp(eq(email), anyString(), any(), eq(10L));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void createAdminAccountHashesPasswordAndSetsExpiry() {
        String email = "student1234567890@st.qnu.edu.vn";
        when(roleRepository.findByName(RoleName.STUDENT)).thenReturn(Optional.of(new Role(RoleName.STUDENT)));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 12);
            return saved;
        });

        LocalDateTime before = LocalDateTime.now();
        authService.createAdminAccount(9, new CreateAdminAccountRequest(
                "1234567890", "Student Name", "Khoa Công nghệ thông tin", email, RoleName.STUDENT));

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User created = userCaptor.getValue();
        assertTrue(created.getPasswordHash().startsWith("bcrypt:"));
        assertNotNull(created.getTemporaryPasswordExpiresAt());
        assertTrue(created.getTemporaryPasswordExpiresAt().isAfter(before.plusHours(23)));
        verify(userRoleRepository).save(any(UserRole.class));
        verify(studentProfileWriter).insert(12, "1234567890", "Student Name",
                null, "Khoa Công nghệ thông tin", null, email);
        verify(mailService).sendTemporaryPassword(eq(email), eq("Student Name"), anyString(), eq(24L));
    }

    @Test
    void updateAdminAccountUpdatesProfileAndReplacesRole() {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", 4);
        user.setEmail("student1234567890@st.qnu.edu.vn");
        user.setFullName("Old Name");
        Map<String, Object> profile = Map.of("student_code", "1234567890");
        when(userRepository.findById(4)).thenReturn(Optional.of(user));
        when(userRepository.findByEmailIgnoreCase("newname1234567890@st.qnu.edu.vn")).thenReturn(Optional.empty());
        when(userRoleRepository.findRoleNamesByUserId(4))
                .thenReturn(List.of(RoleName.STUDENT), List.of(RoleName.ORGANIZER));
        when(studentProfileWriter.findByUserId(4)).thenReturn(profile, profile);
        when(roleRepository.findByName(RoleName.ORGANIZER)).thenReturn(Optional.of(new Role(RoleName.ORGANIZER)));

        authService.updateAdminAccount(9, 4, new UpdateAdminAccountRequest(
                "New Name", "newname1234567890@st.qnu.edu.vn", "Khoa Kinh tế và Kế toán", RoleName.ORGANIZER));

        assertEquals("New Name", user.getFullName());
        assertEquals("newname1234567890@st.qnu.edu.vn", user.getEmail());
        verify(studentProfileWriter).updateAccountDetails(
                4, "New Name", "newname1234567890@st.qnu.edu.vn", "Khoa Kinh tế và Kế toán");
        verify(userRoleRepository).deleteAllByUser_Id(4);
        verify(userRoleRepository).save(any(UserRole.class));
    }

    @Test
    void updateAdminAccountStatusChangesStatusAndRevokesSessions() {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", 4);
        user.setEmail("student1234567890@st.qnu.edu.vn");
        user.setStatus(UserStatus.ACTIVE);
        when(userRepository.findById(4)).thenReturn(Optional.of(user));
        when(userRoleRepository.findRoleNamesByUserId(4)).thenReturn(List.of(RoleName.STUDENT));

        authService.updateAdminAccountStatus(4, new UpdateAdminAccountStatusRequest(UserStatus.LOCKED));

        assertEquals(UserStatus.LOCKED, user.getStatus());
        verify(refreshTokenRepository).revokeAllActive(eq(4), any(LocalDateTime.class));
    }

    @Test
    void refreshReportsAdminLockEvenWhenRefreshTokenWasRevoked() {
        RefreshToken token = new RefreshToken();
        token.setUserId(4);
        token.setStatus(TokenStatus.REVOKED);
        User user = new User();
        user.setStatus(UserStatus.LOCKED);
        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(token));
        when(userRepository.findById(4)).thenReturn(Optional.of(user));

        BusinessException error = assertThrows(BusinessException.class,
                () -> authService.refresh("revoked-token", null, null));

        assertEquals(HttpStatus.LOCKED, error.getStatus());
        assertEquals(Map.of("errorCode", "ACCOUNT_LOCKED"), error.getResult());
    }

    @Test
    void requestTemporaryPasswordRehashesAndRenewsExpiredCredential() {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", 5);
        user.setEmail("student1234567890@st.qnu.edu.vn");
        user.setFullName("Student Name");
        user.setPasswordHash("old-hash");
        user.setStatus(UserStatus.ACTIVE);
        user.setTemporaryPasswordExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(userRepository.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        when(studentProfileWriter.hasStudentCode(5, "1234567890")).thenReturn(true);

        authService.requestTemporaryPassword(new RequestTemporaryPasswordRequest(
                user.getEmail(), "1234567890"));

        assertTrue(user.getPasswordHash().startsWith("bcrypt:"));
        assertTrue(user.getTemporaryPasswordExpiresAt().isAfter(LocalDateTime.now().plusHours(23)));
        verify(refreshTokenRepository).revokeAllActive(eq(5), any(LocalDateTime.class));
        verify(mailService).sendTemporaryPassword(eq(user.getEmail()), eq("Student Name"), anyString(), eq(24L));
    }

    @Test
    void loginRejectsExpiredTemporaryPassword() {
        User user = new User();
        user.setEmail("existing@example.net");
        user.setPasswordHash("stored-hash");
        user.setStatus(UserStatus.ACTIVE);
        user.setEmailVerified(true);
        user.setTemporaryPasswordExpiresAt(LocalDateTime.now().minusSeconds(1));
        when(userRepository.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("temporary-password", "stored-hash")).thenReturn(true);

        BusinessException error = assertThrows(BusinessException.class,
                () -> authService.login(user.getEmail(), "temporary-password", null, null));

        assertEquals(HttpStatus.FORBIDDEN, error.getStatus());
    }

    @Test
    void loginAllowsExistingNonSchoolEmailAccount() {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", 6);
        user.setEmail("existing@example.net");
        user.setPasswordHash("stored-hash");
        user.setStatus(UserStatus.ACTIVE);
        user.setEmailVerified(true);
        when(userRepository.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("valid-password", "stored-hash")).thenReturn(true);
        when(userRoleRepository.findRoleNamesByUserId(6)).thenReturn(List.of(RoleName.STUDENT));
        when(props.jwt()).thenReturn(new AppProperties.Jwt(null, 15, 30));

        assertNotNull(authService.login(user.getEmail(), "valid-password", null, null));
    }

    @Test
    void resetPasswordClearsTemporaryExpiry() {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", 7);
        user.setEmail("existing@example.net");
        user.setPasswordHash("old-hash");
        user.setTemporaryPasswordExpiresAt(LocalDateTime.now().plusHours(1));
        when(userRepository.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));

        authService.resetPassword(new ResetPasswordRequest(user.getEmail(), "123456", "NewPassword123"));

        assertEquals("bcrypt:NewPassword123", user.getPasswordHash());
        assertNull(user.getTemporaryPasswordExpiresAt());
    }

    @Test
    void changePasswordClearsTemporaryExpiry() {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", 4);
        user.setPasswordHash("old-hash");
        user.setTemporaryPasswordExpiresAt(LocalDateTime.now().plusHours(1));
        when(userRepository.findById(4)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("OldPassword123", "old-hash")).thenReturn(true);
        when(passwordEncoder.matches("NewPassword123", "old-hash")).thenReturn(false);
        when(props.jwt()).thenReturn(new AppProperties.Jwt(null, 15, 30));

        authService.changePassword(4, new ChangePasswordRequest("OldPassword123", "NewPassword123"), null, null);

        assertEquals("bcrypt:NewPassword123", user.getPasswordHash());
        assertNull(user.getTemporaryPasswordExpiresAt());
    }
}
