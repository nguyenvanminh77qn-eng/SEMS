package com.sems.dto.authDTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record RequestTemporaryPasswordRequest(
        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email chưa đúng định dạng")
        String email,

        @NotBlank(message = "Mã sinh viên không được để trống")
        @Pattern(regexp = "^\\d{10}$", message = "Mã sinh viên phải gồm đúng 10 chữ số")
        String studentCode
) {
}
