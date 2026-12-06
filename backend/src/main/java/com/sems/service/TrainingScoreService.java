package com.sems.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

import com.sems.common.exception.BusinessException;
import com.sems.common.exception.ResourceNotFoundException;
import com.sems.common.util.JdbcValues;

@Service
public class TrainingScoreService {

    private static final Pattern STUDENT_CODE_PATTERN = Pattern.compile("\\b\\d{6,20}\\b");
    private static final Pattern CELL_COL_PATTERN = Pattern.compile("^([A-Z]+)");

    private final JdbcTemplate jdbc;

    public TrainingScoreService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * Đồng bộ điểm rèn luyện cho các sự kiện đã kết thúc (PUBLISHED):
     * - Sinh viên được giao làm người quản lý (events.organizer_id)
     * - Sinh viên đã điểm danh tham gia (PRESENT / LATE)
     */
    @Transactional
    public void syncEndedEventsScores() {
        Period current = periodOf(LocalDateTime.now());
        jdbc.update("""
                INSERT IGNORE INTO training_scores
                    (student_id, school_year, semester, score, rank_name, eligible)
                SELECT s.id, ?, ?, 0, 'Yếu', FALSE
                FROM students s
                JOIN users u ON u.id = s.user_id
                WHERE s.status = 'ACTIVE' AND u.status = 'ACTIVE'
                """, current.schoolYear(), current.semester());

        List<Map<String, Object>> managerTargets = jdbc.queryForList("""
                SELECT e.id AS event_id, e.name AS event_name, e.organizer_unit, e.start_time,
                       e.training_points, s.id AS student_id
                FROM events e
                JOIN students s ON s.user_id = e.organizer_id AND s.status = 'ACTIVE'
                JOIN users u ON u.id = s.user_id AND u.status = 'ACTIVE'
                WHERE e.status = 'PUBLISHED'
                  AND e.end_time <= CURRENT_TIMESTAMP
                  AND e.training_points > 0
                  AND NOT EXISTS (
                      SELECT 1
                      FROM training_score_activities a
                      JOIN training_scores ts ON ts.id = a.training_score_id
                      WHERE ts.student_id = s.id AND a.event_id = e.id
                  )
                """);
        for (Map<String, Object> row : managerTargets) {
            LocalDateTime start = JdbcValues.toLocalDateTime(row.get("start_time"));
            int points = ((Number) row.get("training_points")).intValue();
            String unit = asString(row.get("organizer_unit"));
            awardActivity(
                    ((Number) row.get("student_id")).intValue(),
                    ((Number) row.get("event_id")).intValue(),
                    "Quản lý sự kiện: " + asString(row.get("event_name")),
                    unit.isEmpty() ? "Ban quản lý sự kiện" : unit,
                    points,
                    start
            );
        }

        List<Map<String, Object>> attendeeTargets = jdbc.queryForList("""
                SELECT e.id AS event_id, e.name AS event_name, e.organizer_unit, e.start_time,
                       e.training_points, s.id AS student_id
                FROM attendance_records ar
                JOIN event_registrations er ON er.id = ar.registration_id AND er.cancelled_at IS NULL
                JOIN events e ON e.id = er.event_id
                JOIN students s ON s.id = er.student_id AND s.status = 'ACTIVE'
                JOIN users u ON u.id = s.user_id AND u.status = 'ACTIVE'
                WHERE e.status = 'PUBLISHED'
                  AND e.end_time <= CURRENT_TIMESTAMP
                  AND e.training_points > 0
                  AND ar.status IN ('PRESENT', 'LATE')
                  AND NOT EXISTS (
                      SELECT 1
                      FROM training_score_activities a
                      JOIN training_scores ts ON ts.id = a.training_score_id
                      WHERE ts.student_id = s.id AND a.event_id = e.id
                  )
                """);
        for (Map<String, Object> row : attendeeTargets) {
            LocalDateTime start = JdbcValues.toLocalDateTime(row.get("start_time"));
            int points = ((Number) row.get("training_points")).intValue();
            String unit = asString(row.get("organizer_unit"));
            awardActivity(
                    ((Number) row.get("student_id")).intValue(),
                    ((Number) row.get("event_id")).intValue(),
                    "Tham gia: " + asString(row.get("event_name")),
                    unit.isEmpty() ? "Nhà trường" : unit,
                    points,
                    start
            );
        }
    }

    /**
     * Admin import danh sách MSSV từ file .xlsx / .csv (hoặc Excel XML .xls) cho một sự kiện:
     * tự tạo đăng ký nếu sinh viên chưa bấm đăng ký trên web, ghi nhận điểm danh EXCEL và cộng điểm rèn luyện.
     */
    @Transactional
    public Map<String, Object> importAttendanceAndAwardScores(Integer eventId, Integer adminUserId, MultipartFile file) {
        if (eventId == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vui lòng chọn sự kiện cần nhập danh sách");
        }
        if (file == null || file.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vui lòng chọn file danh sách (.xlsx hoặc .csv)");
        }

        List<Map<String, Object>> eventRows = jdbc.queryForList("""
                SELECT id, name, organizer_unit, start_time, end_time, training_points, status
                FROM events
                WHERE id = ? AND status <> 'DELETED'
                """, eventId);
        if (eventRows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy sự kiện");
        }
        Map<String, Object> event = eventRows.get(0);
        if ("CANCELLED".equalsIgnoreCase(asString(event.get("status")))) {
            throw new BusinessException(HttpStatus.CONFLICT, "Không thể nhập điểm danh cho sự kiện đã hủy");
        }

        Set<String> studentCodes = parseStudentCodes(file);
        if (studentCodes.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Không tìm thấy mã sinh viên (MSSV) hợp lệ trong file. Hãy kiểm tra lại cột MSSV.");
        }

        String eventName = asString(event.get("name"));
        String unit = asString(event.get("organizer_unit"));
        LocalDateTime startTime = JdbcValues.toLocalDateTime(event.get("start_time"));
        LocalDateTime endTime = JdbcValues.toLocalDateTime(event.get("end_time"));
        int points = event.get("training_points") != null ? ((Number) event.get("training_points")).intValue() : 5;
        LocalDateTime checkedInAt = LocalDateTime.now().isBefore(endTime) ? LocalDateTime.now() : endTime;

        int importedCount = 0;
        int alreadyRecordedCount = 0;
        List<String> notFoundCodes = new ArrayList<>();

        for (String code : studentCodes) {
            List<Map<String, Object>> studentRows = jdbc.queryForList("""
                    SELECT s.id, s.email, s.phone
                    FROM students s
                    JOIN users u ON u.id = s.user_id
                    WHERE s.student_code = ? AND s.status = 'ACTIVE' AND u.status = 'ACTIVE'
                    LIMIT 1
                    """, code);
            if (studentRows.isEmpty()) {
                notFoundCodes.add(code);
                continue;
            }
            Map<String, Object> student = studentRows.get(0);
            int studentId = ((Number) student.get("id")).intValue();

            Integer registrationId = findOrCreateRegistration(
                    studentId, eventId, asString(student.get("phone")), asString(student.get("email")), checkedInAt);

            jdbc.update("""
                    INSERT INTO attendance_records (registration_id, status, method, checked_in_at, marked_by)
                    VALUES (?, 'PRESENT', 'EXCEL', ?, ?)
                    ON DUPLICATE KEY UPDATE
                        status = 'PRESENT',
                        method = CASE WHEN method = 'QR' THEN method ELSE 'EXCEL' END,
                        checked_in_at = COALESCE(checked_in_at, VALUES(checked_in_at)),
                        marked_by = VALUES(marked_by)
                    """, registrationId, checkedInAt, adminUserId);

            if (points > 0) {
                boolean awarded = awardActivity(
                        studentId,
                        eventId,
                        "Tham gia: " + eventName,
                        unit.isEmpty() ? "Đơn vị tổ chức" : unit,
                        points,
                        startTime
                );
                if (awarded) {
                    importedCount++;
                } else {
                    alreadyRecordedCount++;
                }
            } else {
                importedCount++;
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("eventId", eventId);
        result.put("eventName", eventName);
        result.put("pointsAwarded", points);
        result.put("totalCodes", studentCodes.size());
        result.put("importedCount", importedCount);
        result.put("alreadyRecordedCount", alreadyRecordedCount);
        result.put("notFoundCodes", notFoundCodes);
        return result;
    }

    private Integer findOrCreateRegistration(int studentId, int eventId, String phone, String email, LocalDateTime at) {
        List<Integer> existing = jdbc.queryForList("""
                SELECT id FROM event_registrations
                WHERE student_id = ? AND event_id = ? AND cancelled_at IS NULL
                LIMIT 1
                """, Integer.class, studentId, eventId);
        if (!existing.isEmpty()) {
            return existing.get(0);
        }
        String code = "IMP-" + eventId + "-" + studentId + "-" + UUID.randomUUID().toString().substring(0, 6);
        if (code.length() > 30) {
            code = code.substring(0, 30);
        }
        jdbc.update("""
                INSERT INTO event_registrations
                    (registration_code, student_id, event_id, phone, email, commitment_accepted, status, registered_at)
                VALUES (?, ?, ?, ?, ?, TRUE, 'REGISTERED', ?)
                """, code, studentId, eventId, phone.isEmpty() ? null : phone, email.isEmpty() ? null : email, at);
        return jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
    }

    @Transactional
    public boolean awardActivity(int studentId, int eventId, String activityName, String organizer,
                                 int points, LocalDateTime occurredAt) {
        if (points <= 0) {
            return false;
        }
        Integer exists = jdbc.queryForObject("""
                SELECT COUNT(*)
                FROM training_score_activities a
                JOIN training_scores ts ON ts.id = a.training_score_id
                WHERE ts.student_id = ? AND a.event_id = ?
                """, Integer.class, studentId, eventId);
        if (exists != null && exists > 0) {
            return false;
        }

        Period period = periodOf(occurredAt);
        List<Map<String, Object>> scoreRows = jdbc.queryForList("""
                SELECT id, score
                FROM training_scores
                WHERE student_id = ? AND school_year = ? AND semester = ?
                LIMIT 1
                """, studentId, period.schoolYear(), period.semester());

        int trainingScoreId;
        BigDecimal currentScore;
        if (scoreRows.isEmpty()) {
            currentScore = BigDecimal.ZERO;
            BigDecimal nextScore = currentScore.add(BigDecimal.valueOf(points)).min(BigDecimal.valueOf(100));
            String rank = rankForScore(nextScore);
            boolean eligible = nextScore.compareTo(BigDecimal.valueOf(65)) >= 0;
            jdbc.update("""
                    INSERT INTO training_scores (student_id, school_year, semester, score, rank_name, eligible)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """, studentId, period.schoolYear(), period.semester(), nextScore, rank, eligible);
            trainingScoreId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        } else {
            trainingScoreId = ((Number) scoreRows.get(0).get("id")).intValue();
            currentScore = JdbcValues.toBigDecimal(scoreRows.get(0).get("score"));
            BigDecimal nextScore = currentScore.add(BigDecimal.valueOf(points)).min(BigDecimal.valueOf(100));
            String rank = rankForScore(nextScore);
            boolean eligible = nextScore.compareTo(BigDecimal.valueOf(65)) >= 0;
            jdbc.update("""
                    UPDATE training_scores
                    SET score = ?, rank_name = ?, eligible = ?
                    WHERE id = ?
                    """, nextScore, rank, eligible, trainingScoreId);
        }

        String safeName = activityName.length() > 255 ? activityName.substring(0, 255) : activityName;
        String safeOrg = organizer != null && organizer.length() > 150 ? organizer.substring(0, 150) : organizer;
        jdbc.update("""
                INSERT INTO training_score_activities
                    (training_score_id, event_id, activity_name, organizer, points, occurred_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """, trainingScoreId, eventId, safeName, safeOrg, BigDecimal.valueOf(points), occurredAt);
        return true;
    }

    private record Period(String schoolYear, String semester) {}

    private static Period periodOf(LocalDateTime dt) {
        int year = dt.getYear();
        int month = dt.getMonthValue();
        if (month >= 9) {
            return new Period(year + "-" + (year + 1), "HK1");
        }
        return new Period((year - 1) + "-" + year, "HK2");
    }

    private static String rankForScore(BigDecimal score) {
        double v = score.doubleValue();
        if (v >= 90) return "Xuất sắc";
        if (v >= 80) return "Tốt";
        if (v >= 65) return "Khá";
        if (v >= 50) return "Trung bình";
        return "Yếu";
    }

    private Set<String> parseStudentCodes(MultipartFile file) {
        String filename = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        try {
            byte[] bytes = file.getBytes();
            if (filename.endsWith(".xlsx") || isZipHeader(bytes)) {
                return extractFromXlsx(bytes);
            }
            if (filename.endsWith(".xls") && isXmlSpreadsheet(bytes)) {
                return extractFromXmlSpreadsheet(bytes);
            }
            if (filename.endsWith(".csv") || filename.endsWith(".txt")) {
                return extractFromText(new String(bytes, StandardCharsets.UTF_8));
            }
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Định dạng file không được hỗ trợ. Vui lòng dùng file Excel (.xlsx) hoặc .csv");
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Không đọc được file danh sách. Hãy dùng file mẫu .xlsx hoặc .csv hợp lệ.");
        }
    }

    private static boolean isZipHeader(byte[] bytes) {
        return bytes.length >= 2 && bytes[0] == 0x50 && bytes[1] == 0x4B;
    }

    private static boolean isXmlSpreadsheet(byte[] bytes) {
        String prefix = new String(bytes, 0, Math.min(bytes.length, 200), StandardCharsets.UTF_8).trim();
        return prefix.startsWith("<?xml") || prefix.contains("<Workbook");
    }

    private Set<String> extractFromText(String text) {
        Set<String> codes = new LinkedHashSet<>();
        String[] lines = text.split("\\r?\\n");
        int mssvCol = -1;
        for (int rowIdx = 0; rowIdx < lines.length; rowIdx++) {
            String line = lines[rowIdx].replace("\uFEFF", "").trim();
            if (line.isEmpty()) continue;
            String[] cols = line.split("[,;\\t]");
            if (mssvCol < 0) {
                int detected = detectMssvColumn(List.of(cols));
                if (detected >= 0) {
                    mssvCol = detected;
                    continue;
                }
            }
            collectCodesFromRow(List.of(cols), mssvCol, codes);
        }
        return codes;
    }

    private Set<String> extractFromXlsx(byte[] bytes) throws Exception {
        List<String> sharedStrings = new ArrayList<>();
        byte[] sheetBytes = null;

        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(bytes))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                String name = entry.getName().toLowerCase(Locale.ROOT);
                if (name.equals("xl/sharedstrings.xml")) {
                    sharedStrings = parseSharedStrings(readEntryBytes(zis));
                } else if (name.equals("xl/worksheets/sheet1.xml") && sheetBytes == null) {
                    sheetBytes = readEntryBytes(zis);
                } else if (name.startsWith("xl/worksheets/sheet") && name.endsWith(".xml") && sheetBytes == null) {
                    sheetBytes = readEntryBytes(zis);
                }
                zis.closeEntry();
            }
        }
        if (sheetBytes == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "File .xlsx không có trang tính hợp lệ");
        }

        Document doc = newSecureDocumentBuilder().parse(new ByteArrayInputStream(sheetBytes));
        NodeList rowNodes = doc.getElementsByTagName("row");
        Set<String> codes = new LinkedHashSet<>();
        int mssvCol = -1;

        for (int i = 0; i < rowNodes.getLength(); i++) {
            Element rowEl = (Element) rowNodes.item(i);
            NodeList cellNodes = rowEl.getElementsByTagName("c");
            Map<Integer, String> rowMap = new HashMap<>();
            int maxCol = -1;
            for (int j = 0; j < cellNodes.getLength(); j++) {
                Element cell = (Element) cellNodes.item(j);
                int colIdx = columnIndexFromRef(cell.getAttribute("r"), j);
                String val = readXlsxCellValue(cell, sharedStrings);
                rowMap.put(colIdx, val);
                if (colIdx > maxCol) maxCol = colIdx;
            }
            List<String> rowValues = new ArrayList<>();
            for (int c = 0; c <= maxCol; c++) {
                rowValues.add(rowMap.getOrDefault(c, ""));
            }
            if (mssvCol < 0) {
                int detected = detectMssvColumn(rowValues);
                if (detected >= 0) {
                    mssvCol = detected;
                    continue;
                }
            }
            collectCodesFromRow(rowValues, mssvCol, codes);
        }
        return codes;
    }

    private Set<String> extractFromXmlSpreadsheet(byte[] bytes) throws Exception {
        Document doc = newSecureDocumentBuilder().parse(new ByteArrayInputStream(bytes));
        NodeList rowNodes = doc.getElementsByTagName("Row");
        Set<String> codes = new LinkedHashSet<>();
        int mssvCol = -1;
        for (int i = 0; i < rowNodes.getLength(); i++) {
            Element rowEl = (Element) rowNodes.item(i);
            NodeList cellNodes = rowEl.getElementsByTagName("Cell");
            List<String> values = new ArrayList<>();
            for (int j = 0; j < cellNodes.getLength(); j++) {
                values.add(cellNodes.item(j).getTextContent().trim());
            }
            if (mssvCol < 0) {
                int detected = detectMssvColumn(values);
                if (detected >= 0) {
                    mssvCol = detected;
                    continue;
                }
            }
            collectCodesFromRow(values, mssvCol, codes);
        }
        return codes;
    }

    private static List<String> parseSharedStrings(byte[] xmlBytes) throws Exception {
        Document doc = newSecureDocumentBuilder().parse(new ByteArrayInputStream(xmlBytes));
        NodeList siNodes = doc.getElementsByTagName("si");
        List<String> list = new ArrayList<>(siNodes.getLength());
        for (int i = 0; i < siNodes.getLength(); i++) {
            list.add(siNodes.item(i).getTextContent());
        }
        return list;
    }

    private static String readXlsxCellValue(Element cell, List<String> sharedStrings) {
        String type = cell.getAttribute("t");
        if ("inlineStr".equals(type)) {
            NodeList isNodes = cell.getElementsByTagName("is");
            return isNodes.getLength() > 0 ? isNodes.item(0).getTextContent().trim() : "";
        }
        NodeList vNodes = cell.getElementsByTagName("v");
        if (vNodes.getLength() == 0) {
            return "";
        }
        String raw = vNodes.item(0).getTextContent().trim();
        if ("s".equals(type)) {
            int idx = Integer.parseInt(raw);
            return idx >= 0 && idx < sharedStrings.size() ? sharedStrings.get(idx).trim() : "";
        }
        return raw;
    }

    private static int columnIndexFromRef(String ref, int fallback) {
        if (ref == null || ref.isBlank()) return fallback;
        Matcher m = CELL_COL_PATTERN.matcher(ref.toUpperCase(Locale.ROOT));
        if (!m.find()) return fallback;
        String letters = m.group(1);
        int col = 0;
        for (int i = 0; i < letters.length(); i++) {
            col = col * 26 + (letters.charAt(i) - 'A' + 1);
        }
        return col - 1;
    }

    private static int detectMssvColumn(List<String> row) {
        for (int i = 0; i < row.size(); i++) {
            String normalized = row.get(i).toLowerCase(Locale.ROOT).trim();
            if (normalized.contains("mssv")
                    || normalized.contains("ma sinh vien")
                    || normalized.contains("mã sinh viên")
                    || normalized.contains("student_code")
                    || normalized.contains("student code")
                    || normalized.contains("studentcode")) {
                return i;
            }
        }
        return -1;
    }

    private static void collectCodesFromRow(List<String> row, int preferredCol, Set<String> out) {
        if (preferredCol >= 0 && preferredCol < row.size()) {
            String candidate = cleanCellNumber(row.get(preferredCol));
            Matcher m = STUDENT_CODE_PATTERN.matcher(candidate);
            if (m.find()) {
                out.add(m.group());
            }
            return;
        }
        for (String cell : row) {
            String candidate = cleanCellNumber(cell);
            Matcher m = STUDENT_CODE_PATTERN.matcher(candidate);
            if (m.find()) {
                out.add(m.group());
                return;
            }
        }
    }

    private static String cleanCellNumber(String raw) {
        String s = raw == null ? "" : raw.trim().replace("\"", "").replace("'", "");
        if (s.matches("^[+-]?\\d+(?:\\.\\d+)?[eE][+-]?\\d+$")) {
            try {
                s = new BigDecimal(s).toPlainString();
            } catch (NumberFormatException ignored) {
                // giữ nguyên nếu không parse được số khoa học
            }
        }
        if (s.endsWith(".0")) {
            s = s.substring(0, s.length() - 2);
        }
        return s;
    }

    private static byte[] readEntryBytes(InputStream in) throws IOException {
        return in.readAllBytes();
    }

    private static javax.xml.parsers.DocumentBuilder newSecureDocumentBuilder() throws Exception {
        DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
        dbf.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
        dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        dbf.setFeature("http://xml.org/sax/features/external-general-entities", false);
        dbf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
        dbf.setExpandEntityReferences(false);
        return dbf.newDocumentBuilder();
    }

    private static String asString(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }
}
