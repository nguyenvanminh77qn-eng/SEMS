package com.sems.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_registrations")
public class EventRegistration {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "registration_code", nullable = false, updatable = false)
    private String registrationCode;

    @Column(name = "student_id", nullable = false, updatable = false)
    private Integer studentId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false, updatable = false)
    private Event event;

    private String phone;
    private String email;

    @Column(name = "commitment_accepted", nullable = false)
    private boolean commitmentAccepted;

    @Column(nullable = false)
    private String status;

    @Column(name = "registered_at", nullable = false, updatable = false)
    private LocalDateTime registeredAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancel_reason")
    private String cancelReason;

    // active_student_id là cột generated của MySQL, không map.

    public Integer getId() { return id; }
    public String getRegistrationCode() { return registrationCode; }
    public void setRegistrationCode(String v) { this.registrationCode = v; }
    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer v) { this.studentId = v; }
    public Event getEvent() { return event; }
    public void setEvent(Event v) { this.event = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public boolean isCommitmentAccepted() { return commitmentAccepted; }
    public void setCommitmentAccepted(boolean v) { this.commitmentAccepted = v; }
    public String getStatus() { return status; }
    public void setStatus(String v) { this.status = v; }
    public LocalDateTime getRegisteredAt() { return registeredAt; }
    public void setRegisteredAt(LocalDateTime v) { this.registeredAt = v; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime v) { this.cancelledAt = v; }
    public String getCancelReason() { return cancelReason; }
    public void setCancelReason(String v) { this.cancelReason = v; }
}
