package com.sems.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "event_reviews")
public class EventReview {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "registration_id", nullable = false, updatable = false)
    private Integer registrationId;

    @Column(nullable = false)
    private Integer rating;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "good_points", columnDefinition = "json")
    private List<String> goodPoints;

    @Column(columnDefinition = "text")
    private String comment;

    @Column(name = "is_anonymous", nullable = false)
    private boolean anonymous;

    @Column(nullable = false)
    private String status;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    public Integer getId() { return id; }
    public Integer getRegistrationId() { return registrationId; }
    public void setRegistrationId(Integer v) { this.registrationId = v; }
    public Integer getRating() { return rating; }
    public void setRating(Integer v) { this.rating = v; }
    public List<String> getGoodPoints() { return goodPoints; }
    public void setGoodPoints(List<String> v) { this.goodPoints = v; }
    public String getComment() { return comment; }
    public void setComment(String v) { this.comment = v; }
    public boolean isAnonymous() { return anonymous; }
    public void setAnonymous(boolean v) { this.anonymous = v; }
    public String getStatus() { return status; }
    public void setStatus(String v) { this.status = v; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime v) { this.submittedAt = v; }
}
