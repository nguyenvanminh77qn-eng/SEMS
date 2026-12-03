package com.sems.dto.eventDTO;

import java.time.LocalDateTime;

public record EventRequest(
        String title,
        String description,
        String location,
        String unit,
        LocalDateTime start,
        LocalDateTime end,
        Integer capacity,
        Integer organizerId,
        String image
) {
}