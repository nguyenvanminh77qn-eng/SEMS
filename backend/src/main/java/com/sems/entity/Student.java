package com.sems.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "students")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private Integer userId;

    @Column(name = "student_code", nullable = false, updatable = false)
    private String studentCode;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "class_name")
    private String className;

    @Column(name = "faculty_name")
    private String facultyName;

    @Column(name = "course_year")
    private String courseYear;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    private String phone;
    private String email;
    private String status;

    public Integer getId() { return id; }
    public Integer getUserId() { return userId; }
    public String getStudentCode() { return studentCode; }
    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getClassName() { return className; }
    public void setClassName(String v) { this.className = v; }
    public String getFacultyName() { return facultyName; }
    public void setFacultyName(String v) { this.facultyName = v; }
    public String getCourseYear() { return courseYear; }
    public void setCourseYear(String v) { this.courseYear = v; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate v) { this.dateOfBirth = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getStatus() { return status; }
}
