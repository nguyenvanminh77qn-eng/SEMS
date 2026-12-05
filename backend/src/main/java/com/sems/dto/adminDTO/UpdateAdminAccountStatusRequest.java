package com.sems.dto.adminDTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateAdminAccountStatusRequest(
        @NotBlank @Pattern(regexp = "ACTIVE|LOCKED") String status) {
}
