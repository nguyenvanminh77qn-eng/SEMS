package com.sems.dto.adminDTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateAdminEventStatusRequest(
        @NotBlank @Pattern(regexp = "PUBLISHED|LOCKED|CANCELLED") String status,
        @Size(max = 255) String reason) {
}
