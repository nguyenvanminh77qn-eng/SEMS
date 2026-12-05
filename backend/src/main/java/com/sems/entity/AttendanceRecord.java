package com.sems.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Chỉ đọc: bảng do module điểm danh (QR) ghi. Dùng để biết sinh viên đã tham gia chưa. */
@Entity
@Table(name = "attendance_records")
public class AttendanceRecord {
    @Id
    private Integer id;

    @Column(name = "registration_id")
    private Integer registrationId;

    private String status;

    @Column(name = "checked_in_at")
    private LocalDateTime checkedInAt;

    public Integer getId() { return id; }
    public Integer getRegistrationId() { return registrationId; }
    public String getStatus() { return status; }
    public LocalDateTime getCheckedInAt() { return checkedInAt; }
}
