package com.sems.controller;

import com.sems.dto.StudentProfileResponse;
import com.sems.dto.UpdateProfileRequest;
import com.sems.security.AuthenticatedUser;
import com.sems.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/student/profile")
public class StudentProfileController {

    private final StudentService service;

    public StudentProfileController(StudentService service) {
        this.service = service;
    }

    /** Xem hồ sơ sinh viên. */
    @GetMapping
    public StudentProfileResponse get(@AuthenticationPrincipal AuthenticatedUser user) {
        return service.getProfile(user.id());
    }

    /** Cập nhật hồ sơ sinh viên. */
    @PutMapping
    public StudentProfileResponse update(@AuthenticationPrincipal AuthenticatedUser user,
                                         @Valid @RequestBody UpdateProfileRequest req) {
        return service.updateProfile(user.id(), req);
    }
}
