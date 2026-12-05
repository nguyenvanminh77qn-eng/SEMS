package com.sems.dto.adminDTO;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Set;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import com.sems.dto.authDTO.RequestTemporaryPasswordRequest;

class CreateAdminAccountRequestTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        validatorFactory.close();
    }

    @Test
    void requiresExactlyTenDigitsAndAListedFaculty() {
        var invalidCode = new CreateAdminAccountRequest(
                "123456789", "Nguyễn Văn A", "Khoa Công nghệ thông tin",
                "student1234567890@st.qnu.edu.vn", "STUDENT");
        var invalidFaculty = new CreateAdminAccountRequest(
                "1234567890", "Nguyễn Văn A", "Khoa không tồn tại",
                "student1234567890@st.qnu.edu.vn", "STUDENT");

        assertEquals(Set.of("studentCode"), validator.validate(invalidCode).stream()
                .map(violation -> violation.getPropertyPath().toString()).collect(java.util.stream.Collectors.toSet()));
        assertEquals(Set.of("facultyName"), validator.validate(invalidFaculty).stream()
                .map(violation -> violation.getPropertyPath().toString()).collect(java.util.stream.Collectors.toSet()));
    }

    @Test
    void acceptsAnAccountWithMatchingSchoolEmailAndStudentCode() {
        var valid = new CreateAdminAccountRequest(
                "1234567890", "Nguyễn Văn A", "Khoa Công nghệ thông tin",
                "student1234567890@st.qnu.edu.vn", "STUDENT");

        assertEquals(0, validator.validate(valid).size());
    }

    @Test
    void rejectsAdminAccountEmailOutsideTheSchoolDomain() {
        var invalid = new CreateAdminAccountRequest(
                "1234567890", "Nguyễn Văn A", "Khoa Công nghệ thông tin",
                "student.personal@example.com", "STUDENT");

        assertEquals(Set.of("email"), validator.validate(invalid).stream()
                .map(violation -> violation.getPropertyPath().toString()).collect(java.util.stream.Collectors.toSet()));
    }

    @Test
    void temporaryPasswordRecoveryRequiresEmailAndTenDigitStudentCode() {
        var invalid = new RequestTemporaryPasswordRequest("student1234567890@st.qnu.edu.vn", "12345");
        var valid = new RequestTemporaryPasswordRequest("student.personal@example.com", "1234567890");

        assertEquals(Set.of("studentCode"), validator.validate(invalid).stream()
                .map(violation -> violation.getPropertyPath().toString()).collect(java.util.stream.Collectors.toSet()));
        assertEquals(0, validator.validate(valid).size());
    }
}
