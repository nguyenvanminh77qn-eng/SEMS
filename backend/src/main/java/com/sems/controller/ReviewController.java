package com.sems.controller;

import com.sems.dto.ReviewRequest;
import com.sems.dto.ReviewResponse;
import com.sems.security.AuthenticatedUser;
import com.sems.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Đánh giá và nhận xét sự kiện — gắn với đăng ký (registration) đã được điểm danh. */
@RestController
@RequestMapping("/api/student/registrations/{registrationId}/review")
public class ReviewController {

    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    @GetMapping
    public ReviewResponse get(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable int registrationId) {
        return service.get(user.id(), registrationId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable int registrationId,
                                 @Valid @RequestBody ReviewRequest req) {
        return service.create(user.id(), registrationId, req);
    }

    @PutMapping
    public ReviewResponse update(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable int registrationId,
                                 @Valid @RequestBody ReviewRequest req) {
        return service.update(user.id(), registrationId, req);
    }
}
