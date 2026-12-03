package com.sems.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank(message = "Vui lòng nhập số điện thoại.")
    @Pattern(regexp = "^[0-9+\\s]{9,13}$", message = "Số điện thoại chưa đúng. Hãy nhập 9 đến 13 chữ số.") String phone,
    @NotBlank(message = "Vui lòng nhập email.")
    @Email(message = "Email chưa đúng định dạng.") @Size(max = 150) String email,
    @AssertTrue(message = "Bạn cần chọn ô cam kết tham gia trước khi đăng ký.") boolean commitmentAccepted
) {}
