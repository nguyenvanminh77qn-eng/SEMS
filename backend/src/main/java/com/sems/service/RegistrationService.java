package com.sems.service;

import com.sems.dto.CancelRequest;
import com.sems.dto.HistoryItemResponse;
import com.sems.dto.RegisterRequest;
import com.sems.dto.RegistrationResponse;
import com.sems.entity.AttendanceRecord;
import com.sems.entity.Event;
import com.sems.entity.EventRegistration;
import com.sems.entity.EventReview;
import com.sems.entity.Student;
import com.sems.common.exception.ApiException;
import com.sems.repository.AttendanceRecordRepository;
import com.sems.repository.EventRegistrationRepository;
import com.sems.repository.EventRepository;
import com.sems.repository.EventReviewRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RegistrationService {

    private static final DateTimeFormatter CODE_DATE = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final StudentService studentService;
    private final EventRepository events;
    private final EventRegistrationRepository registrations;
    private final AttendanceRecordRepository attendances;
    private final EventReviewRepository reviews;
    private final RegistrationMapper mapper;
    private final Clock clock;

    /** false = bỏ qua hạn đăng ký (đến giờ bắt đầu sự kiện) (CHỈ để test: tạo sự kiện diễn ra ngay rồi đăng ký + quét QR). */
    @Value("${app.registration.enforce-deadline:true}")
    private boolean enforceDeadline = true;

    public RegistrationService(StudentService studentService, EventRepository events,
                               EventRegistrationRepository registrations, AttendanceRecordRepository attendances,
                               EventReviewRepository reviews, RegistrationMapper mapper, Clock clock) {
        this.studentService = studentService;
        this.events = events;
        this.registrations = registrations;
        this.attendances = attendances;
        this.reviews = reviews;
        this.mapper = mapper;
        this.clock = clock;
    }

    /* ---------------- Đăng ký tham gia sự kiện ---------------- */

    @Transactional
    public RegistrationResponse register(int userId, int eventId, RegisterRequest req) {
        Student student = studentService.requireByUserId(userId);
        if (!Statuses.STUDENT_ACTIVE.equals(student.getStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "STUDENT_INACTIVE", "Tài khoản sinh viên hiện không được phép đăng ký.");
        }

        // Khóa dòng sự kiện để đếm chỗ trống chính xác khi nhiều sinh viên đăng ký đồng thời.
        Event event = events.findByIdForUpdate(eventId)
            .orElseThrow(() -> ApiException.notFound("EVENT_NOT_FOUND", "Không tìm thấy sự kiện."));
        LocalDateTime now = LocalDateTime.now(clock);

        if (!Statuses.EVENT_OPEN.contains(event.getStatus())) {
            throw ApiException.conflict("EVENT_NOT_OPEN", "Sự kiện này hiện chưa mở đăng ký.");
        }
        if (!event.getEndTime().isAfter(now)) {
            throw ApiException.conflict("EVENT_ENDED", "Sự kiện đã kết thúc nên không thể đăng ký.");
        }
        if (registrations.existsByStudentIdAndEvent_IdAndStatus(student.getId(), eventId, Statuses.REG_REGISTERED)) {
            throw ApiException.conflict("ALREADY_REGISTERED", "Bạn đã đăng ký sự kiện này rồi.");
        }
        // Hạn đăng ký: được đăng ký cho đến đúng giờ bắt đầu sự kiện.
        if (enforceDeadline && !now.isBefore(event.getStartTime())) {
            throw ApiException.conflict("REGISTRATION_CLOSED", "Đã quá hạn đăng ký của sự kiện này.");
        }
        if (event.getMaxParticipants() != null
            && registrations.countByEvent_IdAndStatus(eventId, Statuses.REG_REGISTERED) >= event.getMaxParticipants()) {
            throw ApiException.conflict("EVENT_FULL", "Sự kiện đã hết chỗ.");
        }
        List<EventRegistration> conflicts = registrations.findRegisteredOverlapping(
            student.getId(), event.getStartTime(), event.getEndTime());
        if (!conflicts.isEmpty()) {
            throw ApiException.conflict("SCHEDULE_CONFLICT",
                "Sự kiện này trùng lịch với “" + conflicts.get(0).getEvent().getName() + "” ("
                + conflicts.get(0).getEvent().getStartTime().format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"))
                + " - " + conflicts.get(0).getEvent().getEndTime().format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"))
                + ") mà bạn đã đăng ký.");
        }

        EventRegistration r = new EventRegistration();
        r.setRegistrationCode(newCode(now));
        r.setStudentId(student.getId());
        r.setEvent(event);
        r.setPhone(req.phone().trim());
        r.setEmail(req.email().trim());
        r.setCommitmentAccepted(true);
        r.setStatus(Statuses.REG_REGISTERED);
        r.setRegisteredAt(now);
        try {
            registrations.saveAndFlush(r);   // unique (event_id, active_student_id) là chốt chặn cuối
        } catch (DataIntegrityViolationException ex) {
            throw ApiException.conflict("ALREADY_REGISTERED", "Bạn đã đăng ký sự kiện này rồi.");
        }
        return mapper.toResponse(r);
    }

    /* ---------------- Hủy đăng ký ---------------- */

    @Transactional
    public RegistrationResponse cancel(int userId, int registrationId, CancelRequest req) {
        Student student = studentService.requireByUserId(userId);
        EventRegistration r = registrations.findByIdAndStudentId(registrationId, student.getId())
            .orElseThrow(() -> ApiException.notFound("REGISTRATION_NOT_FOUND", "Không tìm thấy đăng ký."));

        if (!Statuses.REG_REGISTERED.equals(r.getStatus())) {
            throw ApiException.conflict("ALREADY_CANCELLED", "Đăng ký này đã được hủy trước đó.");
        }
        if (!mapper.canCancel(r)) {
            throw ApiException.conflict("CANCEL_TOO_LATE", "Chỉ được hủy khi còn hơn 24 giờ trước sự kiện.");
        }
        r.setStatus(Statuses.REG_CANCELLED);
        r.setCancelledAt(LocalDateTime.now(clock));   // đồng thời giải phóng ràng buộc unique (active_student_id = NULL)
        r.setCancelReason(req.reason().trim());
        registrations.save(r);
        return mapper.toResponse(r);
    }

    /* ---------------- Danh sách / lịch sử / lịch ---------------- */

    /** Hủy đăng ký theo mã sự kiện: tìm đăng ký đang hiệu lực của chính sinh viên này rồi hủy. */
    @Transactional
    public RegistrationResponse cancelByEvent(int userId, int eventId, CancelRequest req) {
        Student student = studentService.requireByUserId(userId);
        EventRegistration r = registrations
                .findFirstByStudentIdAndEvent_IdAndStatus(student.getId(), eventId, Statuses.REG_REGISTERED)
                .orElseThrow(() -> ApiException.notFound("REGISTRATION_NOT_FOUND", "Bạn chưa đăng ký sự kiện này."));
        return cancel(userId, r.getId(), req);
    }

    /** status = REGISTERED (mặc định, tab "Sắp tới") hoặc CANCELLED (tab "Đã hủy"). */
    @Transactional(readOnly = true)
    public List<RegistrationResponse> listMine(int userId, String status) {
        String st = status == null ? Statuses.REG_REGISTERED : status.toUpperCase();
        if (!Statuses.REG_REGISTERED.equals(st) && !Statuses.REG_CANCELLED.equals(st)) {
            throw ApiException.badRequest("INVALID_STATUS", "status chỉ nhận REGISTERED hoặc CANCELLED.");
        }
        Student student = studentService.requireByUserId(userId);
        return registrations.findByStudentAndStatus(student.getId(), st).stream().map(mapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<HistoryItemResponse> history(int userId) {
        Student student = studentService.requireByUserId(userId);
        List<EventRegistration> attended = registrations.findAttended(student.getId());
        if (attended.isEmpty()) return List.of();

        List<Integer> ids = attended.stream().map(EventRegistration::getId).toList();
        Map<Integer, AttendanceRecord> att = attendances
            .findByRegistrationIdInAndStatusIn(ids, Statuses.ATTENDED).stream()
            .collect(Collectors.toMap(AttendanceRecord::getRegistrationId, Function.identity(), (a, b) -> a));
        Map<Integer, EventReview> rev = reviews.findByRegistrationIdIn(ids).stream()
            .collect(Collectors.toMap(EventReview::getRegistrationId, Function.identity(), (a, b) -> a));

        return attended.stream().map(r -> {
            AttendanceRecord a = att.get(r.getId());
            EventReview v = rev.get(r.getId());
            return new HistoryItemResponse(r.getId(), r.getRegistrationCode(), mapper.toSummary(r.getEvent()),
                a == null ? null : a.getCheckedInAt(), v != null, v == null ? null : v.getRating());
        }).toList();
    }

    /** Lịch hoạt động cá nhân: các sự kiện đã đăng ký có thời gian rơi vào [from, to] (gồm cả ngày to). */
    @Transactional(readOnly = true)
    public List<RegistrationResponse> schedule(int userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            throw ApiException.badRequest("INVALID_RANGE", "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.");
        }
        if (from.plusDays(366).isBefore(to)) {
            throw ApiException.badRequest("RANGE_TOO_LARGE", "Khoảng thời gian tối đa là 1 năm.");
        }
        Student student = studentService.requireByUserId(userId);
        return registrations.findRegisteredOverlapping(student.getId(), from.atStartOfDay(), to.plusDays(1).atStartOfDay())
            .stream().map(mapper::toResponse).toList();
    }

    private static String newCode(LocalDateTime now) {
        return "DK-" + now.format(CODE_DATE) + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
    }
}
