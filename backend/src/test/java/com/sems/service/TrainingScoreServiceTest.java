package com.sems.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;

import com.sems.common.exception.BusinessException;

class TrainingScoreServiceTest {

    @Test
    void importCsvCreatesAttendanceAndAwardsPoints() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        TrainingScoreService service = new TrainingScoreService(jdbc);

        LocalDateTime start = LocalDateTime.of(2026, 10, 15, 8, 0);
        LocalDateTime end = LocalDateTime.of(2026, 10, 15, 11, 0);
        when(jdbc.queryForList(anyString(), eq(10))).thenReturn(List.of(Map.of(
                "id", 10,
                "name", "Hội thảo AI",
                "organizer_unit", "Khoa CNTT",
                "start_time", start,
                "end_time", end,
                "training_points", 5,
                "status", "PUBLISHED"
        )));

        when(jdbc.queryForList(anyString(), eq("4751050247"))).thenReturn(List.of(Map.of(
                "id", 7,
                "email", "nguyen4751050247@st.qnu.edu.vn",
                "phone", "0900000000"
        )));
        when(jdbc.queryForList(anyString(), eq("9999999999"))).thenReturn(List.of());
        when(jdbc.queryForList(anyString(), eq(Integer.class), eq(7), eq(10))).thenReturn(List.of(101));
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(7), eq(10))).thenReturn(0);
        when(jdbc.queryForList(anyString(), eq(7), eq("2026-2027"), eq("HK1"))).thenReturn(List.of(Map.of(
                "id", 55,
                "score", BigDecimal.valueOf(80)
        )));

        MockMultipartFile csv = new MockMultipartFile(
                "file",
                "diem-danh.csv",
                "text/csv",
                "MSSV,Ho ten\n4751050247,Nguyen Phuong\n9999999999,Khong ton tai\n".getBytes(StandardCharsets.UTF_8)
        );

        Map<String, Object> result = service.importAttendanceAndAwardScores(10, 1, csv);

        assertEquals(2, result.get("totalCodes"));
        assertEquals(1, result.get("importedCount"));
        assertEquals(List.of("9999999999"), result.get("notFoundCodes"));
    }

    @Test
    void importXlsxExtractsStudentCodes() throws Exception {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        TrainingScoreService service = new TrainingScoreService(jdbc);

        LocalDateTime start = LocalDateTime.of(2026, 11, 20, 8, 0);
        LocalDateTime end = LocalDateTime.of(2026, 11, 20, 11, 0);
        when(jdbc.queryForList(anyString(), eq(11))).thenReturn(List.of(Map.of(
                "id", 11,
                "name", "Workshop",
                "organizer_unit", "Đoàn Thanh niên",
                "start_time", Timestamp.valueOf(start),
                "end_time", Timestamp.valueOf(end),
                "training_points", 5,
                "status", "PUBLISHED"
        )));
        when(jdbc.queryForList(anyString(), eq("4751050248"))).thenReturn(List.of());

        byte[] xlsxBytes = minimalXlsx(new String[][] {
                { "DANH SACH THAM GIA", "" },
                { "SDT", "MSSV" },
                { "0901234567", "4.751050248E9" }
        });
        MockMultipartFile xlsx = new MockMultipartFile(
                "file", "ds.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                xlsxBytes
        );

        Map<String, Object> result = service.importAttendanceAndAwardScores(11, 1, xlsx);
        assertEquals(1, result.get("totalCodes"));
        assertEquals(List.of("4751050248"), result.get("notFoundCodes"));
    }

    @Test
    void importRejectsUnsupportedExtension() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        TrainingScoreService service = new TrainingScoreService(jdbc);
        when(jdbc.queryForList(anyString(), eq(10))).thenReturn(List.of(Map.of(
                "id", 10,
                "name", "Hội thảo",
                "organizer_unit", "Khoa",
                "start_time", Timestamp.valueOf(LocalDateTime.now()),
                "end_time", Timestamp.valueOf(LocalDateTime.now().plusHours(2)),
                "training_points", 5,
                "status", "PUBLISHED"
        )));
        MockMultipartFile pdf = new MockMultipartFile("file", "list.pdf", "application/pdf", new byte[] { 1, 2, 3 });

        BusinessException ex = assertThrows(BusinessException.class,
                () -> service.importAttendanceAndAwardScores(10, 1, pdf));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    private static byte[] minimalXlsx(String[][] rows) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos)) {
            StringBuilder sheet = new StringBuilder("<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
                    + "<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData>");
            for (int r = 0; r < rows.length; r++) {
                sheet.append("<row r=\"").append(r + 1).append("\">");
                for (int c = 0; c < rows[r].length; c++) {
                    String ref = String.valueOf((char) ('A' + c)) + (r + 1);
                    sheet.append("<c r=\"").append(ref).append("\" t=\"inlineStr\"><is><t>")
                            .append(rows[r][c])
                            .append("</t></is></c>");
                }
                sheet.append("</row>");
            }
            sheet.append("</sheetData></worksheet>");
            zos.putNextEntry(new ZipEntry("xl/worksheets/sheet1.xml"));
            zos.write(sheet.toString().getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();
        }
        return baos.toByteArray();
    }
}
