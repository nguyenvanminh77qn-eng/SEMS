package com.sems.dto.adminDTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SaveAdminNewsRequest(
        @NotBlank @Size(max = 255) String title,
        @NotBlank @Size(max = 10000) String content,
        @Size(max = 2_000_000) String coverData) {
}
