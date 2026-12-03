package com.sems.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Chỉ đọc: bảng events do module quản lý sự kiện chịu trách nhiệm. */
@Entity
@Table(name = "events")
public class Event {
    @Id
    private Integer id;

    private String name;

    @Column(name = "cover_text")
    private String coverText;

    @Column(name = "location")
    private String location;

    @Column(name = "organizer_unit")
    private String organizerUnit;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "max_participants")
    private Integer maxParticipants;

    private String status;

    public Integer getId() { return id; }
    public String getName() { return name; }
    public String getCoverText() { return coverText; }
    public String getLocation() { return location; }
    public String getOrganizerUnit() { return organizerUnit; }
    public LocalDateTime getStartTime() { return startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public Integer getMaxParticipants() { return maxParticipants; }
    public String getStatus() { return status; }
}
