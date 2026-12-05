package com.sems.service.authService;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class SchoolEmailPolicyTest {

    @Test
    void studentEmailMustEndWithMatchingTenDigitStudentCode() {
        assertTrue(SchoolEmailPolicy.isStudentAddress("minh4751050189@st.qnu.edu.vn", "4751050189"));
        assertFalse(SchoolEmailPolicy.isStudentAddress("minh4751050189@st.qnu.edu.vn", "4751050190"));
        assertFalse(SchoolEmailPolicy.isStudentAddress("minh@st.qnu.edu.vn", "4751050189"));
        assertFalse(SchoolEmailPolicy.isStudentAddress("minh4751050189@gmail.com", "4751050189"));
    }

    @Test
    void adminCanUseOfficialQnuDomains() {
        assertTrue(SchoolEmailPolicy.isUniversityAddress("admin@qnu.edu.vn"));
        assertTrue(SchoolEmailPolicy.isUniversityAddress("admin@st.qnu.edu.vn"));
        assertFalse(SchoolEmailPolicy.isUniversityAddress("admin@gmail.com"));
    }
}
