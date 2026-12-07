package com.sems.service;

import java.util.Set;

public final class Statuses {
    private Statuses() {}

    public static final String REG_REGISTERED = "REGISTERED";
    public static final String REG_CANCELLED = "CANCELLED";
    public static final String ATTENDANCE_PRESENT = "PRESENT";
    public static final String ATTENDANCE_LATE = "LATE";
    /** Điểm danh QR thành công: đúng giờ (PRESENT) hoặc đến muộn (LATE) đều tính là đã tham gia. */
    public static final Set<String> ATTENDED = Set.of(ATTENDANCE_PRESENT, ATTENDANCE_LATE);
    public static final String REVIEW_VISIBLE = "VISIBLE";
    public static final String STUDENT_ACTIVE = "ACTIVE";

    /**
     * Trạng thái sự kiện cho phép đăng ký. File SQL chỉ đặt mặc định 'DRAFT', chưa chốt các giá trị còn lại
     * -> đối chiếu với module quản lý sự kiện và sửa tại đây nếu khác.
     */
    public static final Set<String> EVENT_OPEN = Set.of("PUBLISHED", "OPEN", "ONGOING");
}
