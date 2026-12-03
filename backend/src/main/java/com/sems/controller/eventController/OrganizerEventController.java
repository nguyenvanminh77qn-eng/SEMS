package com.sems.controller.eventController;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.response.ApiResponse;
import com.sems.dto.eventDTO.EventResponse;
import com.sems.service.eventService.EventService;

@RestController
@RequestMapping("/api/v1/organizer")
public class OrganizerEventController {

    private final EventService eventService;

    public OrganizerEventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/events")
    public ApiResponse<List<EventResponse>> getMyEvents() {
        return ApiResponse.ok(eventService.getMyEventsForOrganizer());
    }
}