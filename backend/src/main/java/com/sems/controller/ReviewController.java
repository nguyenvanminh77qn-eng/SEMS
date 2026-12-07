package com.sems.controller;

import com.sems.common.response.ApiResponse;
import com.sems.dto.ReviewRequest;
import com.sems.dto.ReviewResponse;
import com.sems.security.AuthenticatedUser;
import com.sems.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Đánh giá và nhận xét sự kiện — gắn với đăng ký (registration) đã được điểm danh. */
@RestController
@RequestMapping("/api/v1/student/registrations/{registrationId}/review")
@PreAuthorize("hasRole('STUDENT')")
public class ReviewController {

    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<ReviewResponse> get(@AuthenticationPrincipal AuthenticatedUser user,
                                           @PathVariable int registrationId) {
        return ApiResponse.ok(service.get(user.id(), registrationId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ReviewResponse> create(@AuthenticationPrincipal AuthenticatedUser user,
                                              @PathVariable int registrationId,
                                              @Valid @RequestBody ReviewRequest req) {
        return ApiResponse.created("Đã gửi đánh giá", service.create(user.id(), registrationId, req));
    }

    @PutMapping
    public ApiResponse<ReviewResponse> update(@AuthenticationPrincipal AuthenticatedUser user,
                                              @PathVariable int registrationId,
                                              @Valid @RequestBody ReviewRequest req) {
        return ApiResponse.ok("Đã cập nhật đánh giá", service.update(user.id(), registrationId, req));
    }
}
