package com.sems.dto.adminDTO;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record SaveAdminEventRequest(
        @NotBlank @Size(max = 255) String name,
        @NotBlank @Size(max = 10000) String description,
        @NotBlank @Size(max = 255) String location,
        @Size(max = 150) String organizerUnit,
        Integer organizerId,
        @Size(max = 150) String managerName,
        @NotNull LocalDateTime startTime,
        @NotNull LocalDateTime endTime,
        @NotNull @Positive Integer maxParticipants,
        @Min(0) @Max(100) Integer trainingPoints,
        @Size(max = 2_000_000) String coverData) {
}
