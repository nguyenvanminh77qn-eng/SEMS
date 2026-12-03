package com.sems.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelRequest(
    @NotBlank(message = "Vui lòng chọn lý do hủy đăng ký.")
    @Size(max = 255, message = "Lý do tối đa 255 ký tự.") String reason
) {}
