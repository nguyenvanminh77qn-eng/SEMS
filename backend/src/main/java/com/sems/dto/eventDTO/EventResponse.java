package com.sems.dto.eventDTO;

import java.time.LocalDateTime;

import com.sems.entity.Event;

public record EventResponse(
        Integer id,
        String title,
        String coverText,
        String description,
        String location,
        String unit,
        LocalDateTime start,
        LocalDateTime end,
        Integer capacity,
        int registered,
        Integer organizerId,
        String organizerName,
        String image,
        String dbStatus,
        String timeStatus,
        boolean locked,
        boolean cancelled,
        String lockReason,
        String cancelReason
) {
    public static EventResponse from(Event e, int registeredCount) {
        LocalDateTime now = LocalDateTime.now();
        String timeStatus;
        if (now.isBefore(e.getStartTime())) {
            timeStatus = "upcoming";
        } else if (!now.isAfter(e.getEndTime())) {
            timeStatus = "ongoing";
        } else {
            timeStatus = "ended";
        }

        return new EventResponse(
                e.getId(),
                e.getName(),
                e.getCoverText() != null ? e.getCoverText() : e.getName().toUpperCase(),
                e.getDescription(),
                e.getLocation(),
                e.getOrganizerUnit(),
                e.getStartTime(),
                e.getEndTime(),
                e.getMaxParticipants(),
                registeredCount,
                e.getOrganizer() != null ? e.getOrganizer().getId() : null,
                e.getOrganizer() != null ? e.getOrganizer().getFullName() : null,
                e.getImageUrl(),
                e.getStatus(),
                timeStatus,
                "LOCKED".equals(e.getStatus()),
                "CANCELLED".equals(e.getStatus()),
                e.getLockReason(),
                e.getCancelReason()
        );
    }
}