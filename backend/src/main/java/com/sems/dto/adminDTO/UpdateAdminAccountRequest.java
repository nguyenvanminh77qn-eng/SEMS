package com.sems.dto.adminDTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateAdminAccountRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Size(max = 150) @Email String email,
        @Size(max = 150) String facultyName,
        @NotBlank @Pattern(regexp = "STUDENT|ORGANIZER") String role) {
}
