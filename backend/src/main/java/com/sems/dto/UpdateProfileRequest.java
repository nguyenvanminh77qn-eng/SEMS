package com.sems.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** Mã sinh viên không được sửa. */
public record UpdateProfileRequest(
    @NotBlank(message = "Họ tên không được để trống.") @Size(max = 100, message = "Họ tên tối đa 100 ký tự.") String fullName,
    @Size(max = 50, message = "Tên lớp tối đa 50 ký tự.") String className,
    @Size(max = 150, message = "Tên khoa tối đa 150 ký tự.") String facultyName,
    @Size(max = 10, message = "Khóa tối đa 10 ký tự.") String courseYear,
    @Past(message = "Ngày sinh phải là ngày trong quá khứ.") LocalDate dateOfBirth,
    @Pattern(regexp = "^[0-9+\\s]{9,13}$", message = "Số điện thoại chưa đúng. Hãy nhập 9 đến 13 chữ số.") String phone,
    @Email(message = "Email chưa đúng định dạng.") @Size(max = 150) String email
) {}
