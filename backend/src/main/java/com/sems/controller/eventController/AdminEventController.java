package com.sems.controller.eventController;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.response.ApiResponse;
import com.sems.dto.eventDTO.EventRequest;
import com.sems.dto.eventDTO.EventResponse;
import com.sems.dto.eventDTO.OrganizerOption;
import com.sems.service.eventService.EventService;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminEventController {

    private final EventService eventService;

    public AdminEventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/organizers")
    public ApiResponse<List<OrganizerOption>> getOrganizers() {
        return ApiResponse.ok(eventService.getActiveOrganizers());
    }

    @GetMapping("/events")
    public ApiResponse<List<EventResponse>> getAllEvents() {
        return ApiResponse.ok(eventService.getAllEventsForAdmin());
    }

    @PostMapping("/events")
    public ApiResponse<EventResponse> createEvent(@RequestBody EventRequest request) {
        return ApiResponse.ok("Tạo sự kiện thành công", eventService.createEvent(request));
    }

    @PutMapping("/events/{id}")
    public ApiResponse<EventResponse> updateEvent(@PathVariable Integer id, @RequestBody EventRequest request) {
        return ApiResponse.ok("Cập nhật sự kiện thành công", eventService.updateEvent(id, request));
    }

    @PutMapping("/events/{id}/lock")
    public ApiResponse<EventResponse> lockEvent(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Đã khóa sự kiện", eventService.lockEvent(id, body.get("reason")));
    }

    @PutMapping("/events/{id}/unlock")
    public ApiResponse<EventResponse> unlockEvent(@PathVariable Integer id) {
        return ApiResponse.ok("Đã mở khóa sự kiện", eventService.unlockEvent(id));
    }

    @PutMapping("/events/{id}/cancel")
    public ApiResponse<EventResponse> cancelEvent(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Đã hủy sự kiện", eventService.cancelEvent(id, body.get("reason")));
    }

    @DeleteMapping("/events/{id}")
    public ApiResponse<Void> deleteEvent(@PathVariable Integer id, @RequestParam(defaultValue = "") String reason) {
        eventService.deleteEvent(id, reason);
        return ApiResponse.ok("Đã xóa sự kiện", null);
    }
}
