package com.sems.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ReviewRequest(
    @Min(value = 1, message = "Vui lòng chọn số sao từ 1 đến 5.")
    @Max(value = 5, message = "Vui lòng chọn số sao từ 1 đến 5.") int rating,
    @Size(max = 10, message = "Chọn tối đa 10 điểm tốt.") List<@Size(max = 100) String> goodPoints,
    @Size(max = 1000, message = "Góp ý tối đa 1000 ký tự.") String comment,
    boolean anonymous
) {}
