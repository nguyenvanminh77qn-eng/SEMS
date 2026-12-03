package com.sems.controller.eventController;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.response.ApiResponse;
import com.sems.dto.eventDTO.EventResponse;
import com.sems.service.eventService.EventService;

@RestController
@RequestMapping("/api/v1/public/events")
public class PublicEventController {

    private final EventService eventService;

    public PublicEventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ApiResponse<List<EventResponse>> getPublicEvents() {
        return ApiResponse.ok(eventService.getPublicEventsForStudent());
    }

    @GetMapping("/{id}")
    public ApiResponse<EventResponse> getPublicEventDetail(@PathVariable Integer id) {
        return ApiResponse.ok(eventService.getPublicEventById(id));
    }
}