package com.sems.service.authService;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class SchoolEmailPolicy {

    private static final Pattern STUDENT_EMAIL = Pattern.compile(
            "^([a-z]+)(\\d{10})@st\\.qnu\\.edu\\.vn$", Pattern.CASE_INSENSITIVE);

    private SchoolEmailPolicy() {
    }

    public static boolean isStudentAddress(String email, String studentCode) {
        if (email == null || studentCode == null) {
            return false;
        }
        Matcher matcher = STUDENT_EMAIL.matcher(email.trim());
        return matcher.matches() && matcher.group(2).equals(studentCode.trim());
    }

    public static boolean isUniversityAddress(String email) {
        if (email == null) {
            return false;
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        return normalized.endsWith("@qnu.edu.vn") || normalized.endsWith("@st.qnu.edu.vn");
    }
}
