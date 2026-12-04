package com.sems.dto.adminDTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SendAdminNotificationRequest(
        @NotBlank @Size(max = 255) String title,
        @NotBlank @Size(max = 500) String content,
        @NotBlank @Pattern(regexp = "ALL|STUDENT|ORGANIZER|ADMIN") String target,
        @NotBlank @Pattern(regexp = "ALL|FACULTY|ORGANIZER_UNIT") String scope,
        @Size(max = 150) String facultyName) {
}
