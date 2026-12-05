package com.sems.service;

import com.sems.dto.StudentProfileResponse;
import com.sems.dto.UpdateProfileRequest;
import com.sems.entity.Student;
import com.sems.common.exception.ApiException;
import com.sems.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {

    private final StudentRepository students;

    public StudentService(StudentRepository students) {
        this.students = students;
    }

    public Student requireByUserId(int userId) {
        return students.findByUserId(userId).orElseThrow(
            () -> ApiException.notFound("STUDENT_NOT_FOUND", "Không tìm thấy hồ sơ sinh viên của tài khoản này."));
    }

    @Transactional(readOnly = true)
    public StudentProfileResponse getProfile(int userId) {
        return StudentProfileResponse.from(requireByUserId(userId));
    }

    @Transactional
    public StudentProfileResponse updateProfile(int userId, UpdateProfileRequest req) {
        Student s = requireByUserId(userId);
        s.setFullName(req.fullName().trim());
        s.setClassName(blankToNull(req.className()));
        s.setFacultyName(blankToNull(req.facultyName()));
        s.setCourseYear(blankToNull(req.courseYear()));
        s.setDateOfBirth(req.dateOfBirth());
        s.setPhone(blankToNull(req.phone()));
        s.setEmail(blankToNull(req.email()));
        return StudentProfileResponse.from(students.save(s));
    }

    private static String blankToNull(String v) {
        return v == null || v.isBlank() ? null : v.trim();
    }
}
