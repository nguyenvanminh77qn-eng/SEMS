package com.sems.service;

import com.sems.dto.ReviewRequest;
import com.sems.dto.ReviewResponse;
import com.sems.entity.EventRegistration;
import com.sems.entity.EventReview;
import com.sems.entity.Student;
import com.sems.common.exception.ApiException;
import com.sems.repository.AttendanceRecordRepository;
import com.sems.repository.EventRegistrationRepository;
import com.sems.repository.EventReviewRepository;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {

    private final StudentService studentService;
    private final EventRegistrationRepository registrations;
    private final AttendanceRecordRepository attendances;
    private final EventReviewRepository reviews;
    private final Clock clock;

    public ReviewService(StudentService studentService, EventRegistrationRepository registrations,
                         AttendanceRecordRepository attendances, EventReviewRepository reviews, Clock clock) {
        this.studentService = studentService;
        this.registrations = registrations;
        this.attendances = attendances;
        this.reviews = reviews;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public ReviewResponse get(int userId, int registrationId) {
        EventRegistration r = ownedRegistration(userId, registrationId);
        return reviews.findByRegistrationId(r.getId()).map(ReviewResponse::from)
            .orElseThrow(() -> ApiException.notFound("REVIEW_NOT_FOUND", "Bạn chưa đánh giá sự kiện này."));
    }

    @Transactional
    public ReviewResponse create(int userId, int registrationId, ReviewRequest req) {
        EventRegistration r = ownedRegistration(userId, registrationId);
        requireAttended(r);
        if (reviews.findByRegistrationId(r.getId()).isPresent()) {
            throw ApiException.conflict("REVIEW_EXISTS", "Bạn đã đánh giá sự kiện này. Hãy dùng chức năng sửa đánh giá.");
        }
        EventReview v = new EventReview();
        v.setRegistrationId(r.getId());
        v.setStatus(Statuses.REVIEW_VISIBLE);
        v.setSubmittedAt(LocalDateTime.now(clock));
        apply(v, req);
        try {
            reviews.saveAndFlush(v);
        } catch (DataIntegrityViolationException ex) {
            throw ApiException.conflict("REVIEW_EXISTS", "Bạn đã đánh giá sự kiện này.");
        }
        return ReviewResponse.from(v);
    }

    @Transactional
    public ReviewResponse update(int userId, int registrationId, ReviewRequest req) {
        EventRegistration r = ownedRegistration(userId, registrationId);
        EventReview v = reviews.findByRegistrationId(r.getId())
            .orElseThrow(() -> ApiException.notFound("REVIEW_NOT_FOUND", "Bạn chưa đánh giá sự kiện này."));
        apply(v, req);
        return ReviewResponse.from(reviews.save(v));
    }

    private EventRegistration ownedRegistration(int userId, int registrationId) {
        Student s = studentService.requireByUserId(userId);
        return registrations.findByIdAndStudentId(registrationId, s.getId())
            .orElseThrow(() -> ApiException.notFound("REGISTRATION_NOT_FOUND", "Không tìm thấy đăng ký."));
    }

    private void requireAttended(EventRegistration r) {
        if (!attendances.existsByRegistrationIdAndStatus(r.getId(), Statuses.ATTENDANCE_PRESENT)) {
            throw ApiException.conflict("NOT_ATTENDED", "Chỉ có thể đánh giá sự kiện mà bạn đã tham gia (đã điểm danh).");
        }
    }

    private void apply(EventReview v, ReviewRequest req) {
        v.setRating(req.rating());
        v.setGoodPoints(req.goodPoints() == null ? List.of() : List.copyOf(req.goodPoints()));
        v.setComment(req.comment() == null || req.comment().isBlank() ? null : req.comment().trim());
        v.setAnonymous(req.anonymous());
    }
}
