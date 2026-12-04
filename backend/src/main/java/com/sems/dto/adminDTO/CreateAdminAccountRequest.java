package com.sems.dto.adminDTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateAdminAccountRequest(
        @NotBlank(message = "Mã sinh viên không được để trống")
        @Pattern(regexp = "^\\d{10}$", message = "Mã sinh viên phải gồm đúng 10 chữ số")
        String studentCode,

        @NotBlank(message = "Họ và tên không được để trống")
        @Size(max = 100, message = "Họ và tên tối đa 100 ký tự")
        String fullName,

        @NotBlank(message = "Khoa không được để trống")
        @Pattern(
                regexp = "^(Khoa Công nghệ thông tin|Khoa Kinh tế và Kế toán|Khoa Khoa học tự nhiên|Khoa Khoa học xã hội và Nhân văn|Khoa Ngoại ngữ|Khoa Sư phạm|Khoa Giáo dục thể chất – Quốc phòng|Khoa Kỹ thuật và Công nghệ|Khoa Toán và Thống kê|Khoa Vật lý và Khoa học vật liệu)$",
                message = "Vui lòng chọn một khoa trong danh sách"
        )
        String facultyName,

        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email chưa đúng định dạng")
        @Size(max = 150, message = "Email tối đa 150 ký tự")
        @Pattern(regexp = "(?i)^[a-z]+\\d{10}@st\\.qnu\\.edu\\.vn$",
                message = "Email phải có dạng ten+mã sinh viên@st.qnu.edu.vn")
        String email,

        @NotBlank(message = "Vai trò không được để trống")
        @Pattern(regexp = "^(STUDENT|ORGANIZER)$", message = "Vai trò không hợp lệ")
        String role
) {
}
