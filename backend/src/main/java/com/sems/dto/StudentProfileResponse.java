package com.sems.dto;

import com.sems.entity.Student;
import java.time.LocalDate;

public record StudentProfileResponse(Integer id, String studentCode, String fullName, String className,
                                     String facultyName, String courseYear, LocalDate dateOfBirth,
                                     String phone, String email, String status) {
    public static StudentProfileResponse from(Student s) {
        return new StudentProfileResponse(s.getId(), s.getStudentCode(), s.getFullName(), s.getClassName(),
            s.getFacultyName(), s.getCourseYear(), s.getDateOfBirth(), s.getPhone(), s.getEmail(), s.getStatus());
    }
}
