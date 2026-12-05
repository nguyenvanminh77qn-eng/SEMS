package com.sems.dto.adminDTO;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record SaveAdminEventRequest(
        @NotBlank @Size(max = 255) String name,
        @NotBlank @Size(max = 10000) String description,
        @NotBlank @Size(max = 255) String location,
        @NotBlank @Size(max = 150) String organizerUnit,
        @NotNull Integer organizerId,
        @NotNull LocalDateTime startTime,
        @NotNull LocalDateTime endTime,
        @NotNull @Positive Integer maxParticipants,
        @Size(max = 2_000_000) String coverData) {
}
