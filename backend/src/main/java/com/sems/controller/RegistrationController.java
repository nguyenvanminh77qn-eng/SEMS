    package com.sems.controller;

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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/student")
public class RegistrationController {

    private final RegistrationService service;

    public RegistrationController(RegistrationService service) {
        this.service = service;
    }

    /** Đăng ký tham gia sự kiện. */
    @PostMapping("/events/{eventId}/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistrationResponse register(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable int eventId,
                                         @Valid @RequestBody RegisterRequest req) {
        return service.register(user.id(), eventId, req);
    }

    /** Hủy đăng ký sự kiện. */
    @PutMapping("/registrations/{id}/cancel")
    public RegistrationResponse cancel(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable int id,
                                       @Valid @RequestBody CancelRequest req) {
        return service.cancel(user.id(), id, req);
    }

    /** Xem danh sách sự kiện đã đăng ký (?status=REGISTERED mặc định, hoặc CANCELLED). */
    @GetMapping("/registrations")
    public List<RegistrationResponse> list(@AuthenticationPrincipal AuthenticatedUser user,
                                           @RequestParam(required = false) String status) {
        return service.listMine(user.id(), status);
    }

    /** Xem lịch sử tham gia sự kiện (đã điểm danh). */
    @GetMapping("/registrations/history")
    public List<HistoryItemResponse> history(@AuthenticationPrincipal AuthenticatedUser user) {
        return service.history(user.id());
    }

    /** Xem lịch hoạt động cá nhân theo khoảng ngày: ?from=2026-11-01&to=2026-11-30 */
    @GetMapping("/schedule")
    public List<RegistrationResponse> schedule(@AuthenticationPrincipal AuthenticatedUser user,
                                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.schedule(user.id(), from, to);
    }
}
