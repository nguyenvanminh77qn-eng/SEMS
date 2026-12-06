package com.sems.controller;

import com.sems.common.response.ApiResponse;
import com.sems.dto.CancelRequest;
import com.sems.dto.HistoryItemResponse;
import com.sems.dto.RegisterRequest;
import com.sems.dto.RegistrationResponse;
import com.sems.security.AuthenticatedUser;
import com.sems.service.RegistrationService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/student")
@PreAuthorize("hasRole('STUDENT')")
public class RegistrationController {

    private final RegistrationService service;

    public RegistrationController(RegistrationService service) {
        this.service = service;
    }

    @PostMapping("/events/{eventId}/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RegistrationResponse> register(@AuthenticationPrincipal AuthenticatedUser user,
                                                      @PathVariable int eventId,
                                                      @Valid @RequestBody RegisterRequest req) {
        return ApiResponse.created("Đăng ký thành công", service.register(user.id(), eventId, req));
    }

    @DeleteMapping("/events/{eventId}/registrations")
    public ApiResponse<RegistrationResponse> cancelByEvent(@AuthenticationPrincipal AuthenticatedUser user,
                                                           @PathVariable int eventId,
                                                           @Valid @RequestBody CancelRequest req) {
        return ApiResponse.ok("Đã hủy đăng ký", service.cancelByEvent(user.id(), eventId, req));
    }

    @PutMapping("/registrations/{id}/cancel")
    public ApiResponse<RegistrationResponse> cancel(@AuthenticationPrincipal AuthenticatedUser user,
                                                    @PathVariable int id,
                                                    @Valid @RequestBody CancelRequest req) {
        return ApiResponse.ok("Đã hủy đăng ký", service.cancel(user.id(), id, req));
    }

    @GetMapping("/registrations")
    public ApiResponse<List<RegistrationResponse>> list(@AuthenticationPrincipal AuthenticatedUser user,
                                                        @RequestParam(required = false) String status) {
        return ApiResponse.ok(service.listMine(user.id(), status));
    }

    @GetMapping("/registrations/history")
    public ApiResponse<List<HistoryItemResponse>> history(@AuthenticationPrincipal AuthenticatedUser user) {
        return ApiResponse.ok(service.history(user.id()));
    }

    @GetMapping("/schedule")
    public ApiResponse<List<RegistrationResponse>> schedule(@AuthenticationPrincipal AuthenticatedUser user,
                                                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ApiResponse.ok(service.schedule(user.id(), from, to));
    }
}