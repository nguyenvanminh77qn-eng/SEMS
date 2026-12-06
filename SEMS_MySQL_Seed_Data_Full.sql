-- SEMS - Du lieu mau hoan chinh (seed goc + seed bo sung cho bieu do thong ke).
-- Chay sau SEMS_MySQL_Create_Database.sql tren MySQL 8.0.16+.
-- Tai khoan sinh vien duoc tao boi file nay dung chung mat khau: Student@123
-- Chay lai file se khong tao them cac ban ghi da seed.

SET NAMES utf8mb4;
USE sems_db;

-- Tam tat safe update mode cua MySQL Workbench (loi 1175), bat lai o cuoi file.
SET @old_safe_updates = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;

START TRANSACTION;

INSERT IGNORE INTO roles (name) VALUES
('ADMIN'),
('STUDENT'),
('ORGANIZER');

-- Tai khoan quan tri va don vi to chuc.
-- Neu hai tai khoan nay da ton tai, mat khau hien tai cua chung duoc giu nguyen.
INSERT IGNORE INTO users
    (email, password_hash, full_name, gender, status, email_verified)
VALUES
    ('admin@qnu.edu.vn', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Quản trị viên SEMS', 'Khác', 'ACTIVE', TRUE),
    ('organizer@qnu.edu.vn', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Phòng Công tác sinh viên', 'Khác', 'ACTIVE', TRUE);

INSERT IGNORE INTO users
    (email, phone, password_hash, full_name, gender, status, email_verified)
VALUES
    ('minh4551050101@st.qnu.edu.vn', '0905000101', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Nguyễn Hoàng Minh', 'Nam', 'ACTIVE', TRUE),
    ('lan4551050102@st.qnu.edu.vn', '0905000102', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Trần Ngọc Lan', 'Nữ', 'ACTIVE', TRUE),
    ('hoang4551050103@st.qnu.edu.vn', '0905000103', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Lê Quốc Hoàng', 'Nam', 'ACTIVE', TRUE),
    ('thao4551050104@st.qnu.edu.vn', '0905000104', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Phạm Thu Thảo', 'Nữ', 'ACTIVE', TRUE),
    ('tuan4651050201@st.qnu.edu.vn', '0905000201', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Võ Anh Tuấn', 'Nam', 'ACTIVE', TRUE),
    ('huong4651050202@st.qnu.edu.vn', '0905000202', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Nguyễn Minh Hương', 'Nữ', 'ACTIVE', TRUE),
    ('khanh4651050203@st.qnu.edu.vn', '0905000203', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Đặng Gia Khánh', 'Nam', 'ACTIVE', TRUE),
    ('linh4651050204@st.qnu.edu.vn', '0905000204', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Bùi Khánh Linh', 'Nữ', 'ACTIVE', TRUE),
    ('nam4751050301@st.qnu.edu.vn', '0905000301', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Nguyễn Thành Nam', 'Nam', 'ACTIVE', TRUE),
    ('mai4751050302@st.qnu.edu.vn', '0905000302', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Trần Ngọc Mai', 'Nữ', 'ACTIVE', TRUE),
    ('phuc4751050303@st.qnu.edu.vn', '0905000303', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Lê Minh Phúc', 'Nam', 'ACTIVE', TRUE),
    ('yen4751050304@st.qnu.edu.vn', '0905000304', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Phạm Hải Yến', 'Nữ', 'ACTIVE', TRUE),
    ('duy4851050401@st.qnu.edu.vn', '0905000401', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Võ Quốc Duy', 'Nam', 'ACTIVE', TRUE),
    ('trang4851050402@st.qnu.edu.vn', '0905000402', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Nguyễn Thùy Trang', 'Nữ', 'ACTIVE', TRUE),
    ('long4851050403@st.qnu.edu.vn', '0905000403', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Trần Hoàng Long', 'Nam', 'ACTIVE', TRUE),
    ('chi4851050404@st.qnu.edu.vn', '0905000404', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Lê Bảo Chi', 'Nữ', 'ACTIVE', TRUE),
    ('kiet4951050501@st.qnu.edu.vn', '0905000501', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Phạm Tuấn Kiệt', 'Nam', 'ACTIVE', TRUE),
    ('anh4951050502@st.qnu.edu.vn', '0905000502', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Võ Ngọc Ánh', 'Nữ', 'ACTIVE', TRUE),
    ('quan4951050503@st.qnu.edu.vn', '0905000503', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Nguyễn Nhật Quân', 'Nam', 'ACTIVE', TRUE),
    ('ngoc4951050504@st.qnu.edu.vn', '0905000504', '$2a$10$tyHJSjWRu9mHgrbMWwq07eSYj9fePsxoCIHkoWZm7cIsMjJXt5Y2W', 'Đặng Thùy Ngọc', 'Nữ', 'ACTIVE', TRUE);

INSERT IGNORE INTO user_roles (user_id, role_id, assigner_id)
SELECT u.id, r.id, NULL
FROM users u
JOIN roles r ON r.name = CASE
    WHEN u.email = 'admin@qnu.edu.vn' THEN 'ADMIN'
    WHEN u.email = 'organizer@qnu.edu.vn' THEN 'ORGANIZER'
    ELSE 'STUDENT'
END
WHERE u.email IN (
    'admin@qnu.edu.vn', 'organizer@qnu.edu.vn',
    'minh4551050101@st.qnu.edu.vn', 'lan4551050102@st.qnu.edu.vn',
    'hoang4551050103@st.qnu.edu.vn', 'thao4551050104@st.qnu.edu.vn',
    'tuan4651050201@st.qnu.edu.vn', 'huong4651050202@st.qnu.edu.vn',
    'khanh4651050203@st.qnu.edu.vn', 'linh4651050204@st.qnu.edu.vn',
    'nam4751050301@st.qnu.edu.vn', 'mai4751050302@st.qnu.edu.vn',
    'phuc4751050303@st.qnu.edu.vn', 'yen4751050304@st.qnu.edu.vn',
    'duy4851050401@st.qnu.edu.vn', 'trang4851050402@st.qnu.edu.vn',
    'long4851050403@st.qnu.edu.vn', 'chi4851050404@st.qnu.edu.vn',
    'kiet4951050501@st.qnu.edu.vn', 'anh4951050502@st.qnu.edu.vn',
    'quan4951050503@st.qnu.edu.vn', 'ngoc4951050504@st.qnu.edu.vn'
);

INSERT INTO students
    (user_id, student_code, full_name, class_name, faculty_name, course_year, date_of_birth, phone, email, status)
SELECT u.id, s.student_code, s.full_name, s.class_name, s.faculty_name,
       s.course_year, s.date_of_birth, u.phone, u.email, 'ACTIVE'
FROM (
    SELECT '4551050101' AS student_code, 'Nguyễn Hoàng Minh' AS full_name, 'CNTT K45A' AS class_name, 'Công nghệ thông tin' AS faculty_name, 'K45' AS course_year, '2003-04-12' AS date_of_birth, 'minh4551050101@st.qnu.edu.vn' AS email
    UNION ALL SELECT '4551050102', 'Trần Ngọc Lan', 'CNTT K45A', 'Công nghệ thông tin', 'K45', '2003-08-21', 'lan4551050102@st.qnu.edu.vn'
    UNION ALL SELECT '4551050103', 'Lê Quốc Hoàng', 'CNTT K45B', 'Công nghệ thông tin', 'K45', '2003-01-17', 'hoang4551050103@st.qnu.edu.vn'
    UNION ALL SELECT '4551050104', 'Phạm Thu Thảo', 'CNTT K45B', 'Công nghệ thông tin', 'K45', '2003-11-03', 'thao4551050104@st.qnu.edu.vn'
    UNION ALL SELECT '4651050201', 'Võ Anh Tuấn', 'QTKD K46A', 'Kinh tế và Kế toán', 'K46', '2004-02-14', 'tuan4651050201@st.qnu.edu.vn'
    UNION ALL SELECT '4651050202', 'Nguyễn Minh Hương', 'QTKD K46A', 'Kinh tế và Kế toán', 'K46', '2004-06-09', 'huong4651050202@st.qnu.edu.vn'
    UNION ALL SELECT '4651050203', 'Đặng Gia Khánh', 'QTKD K46B', 'Kinh tế và Kế toán', 'K46', '2004-10-25', 'khanh4651050203@st.qnu.edu.vn'
    UNION ALL SELECT '4651050204', 'Bùi Khánh Linh', 'QTKD K46B', 'Kinh tế và Kế toán', 'K46', '2004-03-30', 'linh4651050204@st.qnu.edu.vn'
    UNION ALL SELECT '4751050301', 'Nguyễn Thành Nam', 'CNTT K47A', 'Công nghệ thông tin', 'K47', '2005-05-11', 'nam4751050301@st.qnu.edu.vn'
    UNION ALL SELECT '4751050302', 'Trần Ngọc Mai', 'CNTT K47A', 'Công nghệ thông tin', 'K47', '2005-09-02', 'mai4751050302@st.qnu.edu.vn'
    UNION ALL SELECT '4751050303', 'Lê Minh Phúc', 'CNTT K47B', 'Công nghệ thông tin', 'K47', '2005-12-19', 'phuc4751050303@st.qnu.edu.vn'
    UNION ALL SELECT '4751050304', 'Phạm Hải Yến', 'CNTT K47B', 'Công nghệ thông tin', 'K47', '2005-07-07', 'yen4751050304@st.qnu.edu.vn'
    UNION ALL SELECT '4851050401', 'Võ Quốc Duy', 'KTMT K48A', 'Kỹ thuật và Công nghệ', 'K48', '2006-01-28', 'duy4851050401@st.qnu.edu.vn'
    UNION ALL SELECT '4851050402', 'Nguyễn Thùy Trang', 'KTMT K48A', 'Kỹ thuật và Công nghệ', 'K48', '2006-04-16', 'trang4851050402@st.qnu.edu.vn'
    UNION ALL SELECT '4851050403', 'Trần Hoàng Long', 'KTMT K48B', 'Kỹ thuật và Công nghệ', 'K48', '2006-08-05', 'long4851050403@st.qnu.edu.vn'
    UNION ALL SELECT '4851050404', 'Lê Bảo Chi', 'KTMT K48B', 'Kỹ thuật và Công nghệ', 'K48', '2006-11-22', 'chi4851050404@st.qnu.edu.vn'
    UNION ALL SELECT '4951050501', 'Phạm Tuấn Kiệt', 'DL K49A', 'Khoa học xã hội và nhân văn', 'K49', '2007-02-13', 'kiet4951050501@st.qnu.edu.vn'
    UNION ALL SELECT '4951050502', 'Võ Ngọc Ánh', 'DL K49A', 'Khoa học xã hội và nhân văn', 'K49', '2007-06-24', 'anh4951050502@st.qnu.edu.vn'
    UNION ALL SELECT '4951050503', 'Nguyễn Nhật Quân', 'DL K49B', 'Khoa học xã hội và nhân văn', 'K49', '2007-09-14', 'quan4951050503@st.qnu.edu.vn'
    UNION ALL SELECT '4951050504', 'Đặng Thùy Ngọc', 'DL K49B', 'Khoa học xã hội và nhân văn', 'K49', '2007-12-01', 'ngoc4951050504@st.qnu.edu.vn'
) AS s
JOIN users u ON u.email = s.email
WHERE NOT EXISTS (
    SELECT 1 FROM students existing
    WHERE existing.student_code = s.student_code OR existing.user_id = u.id
);

-- Su kien da dien ra va sap dien ra tai Dai hoc Quy Nhon.
INSERT INTO events
    (name, cover_text, description, location, organizer_unit, organizer_id,
     start_time, end_time, max_participants, status, created_by)
SELECT e.name, e.cover_text, e.description, e.location, e.organizer_unit,
       organizer.id, e.start_time, e.end_time, e.max_participants, 'PUBLISHED', admin.id
FROM (
    SELECT 'Ngày hội tư vấn và định hướng nghề nghiệp' AS name, 'Hướng nghiệp' AS cover_text, 'Gặp gỡ chuyên gia và tìm hiểu cơ hội nghề nghiệp dành cho sinh viên.' AS description, 'Hội trường B, Đại học Quy Nhơn' AS location, 'Phòng Công tác sinh viên' AS organizer_unit, '2026-02-14 08:00:00' AS start_time, '2026-02-14 11:30:00' AS end_time, 250 AS max_participants
    UNION ALL SELECT 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tình nguyện', 'Sinh viên cùng thu gom rác và tuyên truyền bảo vệ môi trường biển.', 'Bãi biển Quy Nhơn', 'Đoàn Thanh niên', '2026-03-08 06:30:00', '2026-03-08 10:30:00', 120
    UNION ALL SELECT 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Kỹ năng', 'Thực hành xây dựng hồ sơ ứng tuyển và trả lời phỏng vấn cùng nhà tuyển dụng.', 'Phòng hội thảo A, Đại học Quy Nhơn', 'Trung tâm Hỗ trợ sinh viên', '2026-04-12 13:30:00', '2026-04-12 16:30:00', 100
    UNION ALL SELECT 'Giải chạy sinh viên khỏe', 'Thể thao', 'Hoạt động chạy bộ giao lưu, khuyến khích lối sống năng động trong sinh viên.', 'Sân vận động Đại học Quy Nhơn', 'Hội Sinh viên', '2026-05-05 05:45:00', '2026-05-05 09:00:00', 300
    UNION ALL SELECT 'Ngày hội hiến máu tình nguyện', 'Cộng đồng', 'Tiếp nhận đăng ký hiến máu và tư vấn sức khỏe cùng đội ngũ y tế.', 'Nhà đa năng, Đại học Quy Nhơn', 'Đoàn Thanh niên', '2026-05-20 07:30:00', '2026-05-20 11:30:00', 180
    UNION ALL SELECT 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Khởi nghiệp', 'Chia sẻ kinh nghiệm phát triển ý tưởng và xây dựng mô hình kinh doanh.', 'Hội trường A, Đại học Quy Nhơn', 'Câu lạc bộ Khởi nghiệp', '2026-06-12 14:00:00', '2026-06-12 17:00:00', 150
    UNION ALL SELECT 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Kỹ năng', 'Hướng dẫn nhận biết tình huống khẩn cấp và thực hành sơ cấp cứu ban đầu.', 'Phòng thực hành C, Đại học Quy Nhơn', 'Phòng Công tác sinh viên', '2026-07-20 08:00:00', '2026-07-20 11:00:00', 80
    UNION ALL SELECT 'Ngày hội văn hóa các câu lạc bộ', 'Giao lưu', 'Các câu lạc bộ giới thiệu hoạt động và kết nối thành viên mới.', 'Quảng trường trung tâm, Đại học Quy Nhơn', 'Hội Sinh viên', '2026-08-25 15:00:00', '2026-08-25 19:00:00', 400
    UNION ALL SELECT 'Workshop thiết kế giao diện người dùng', 'Công nghệ', 'Thực hành quy trình thiết kế giao diện ứng dụng từ nghiên cứu đến nguyên mẫu.', 'Phòng máy 302, Đại học Quy Nhơn', 'Câu lạc bộ Tin học', '2026-09-15 13:30:00', '2026-09-15 16:30:00', 60
    UNION ALL SELECT 'Hội thảo du lịch xanh Bình Định', 'Du lịch', 'Trao đổi về phát triển du lịch bền vững và gìn giữ giá trị địa phương.', 'Hội trường B, Đại học Quy Nhơn', 'Khoa Khoa học xã hội và nhân văn', '2026-10-10 08:00:00', '2026-10-10 11:00:00', 160
    UNION ALL SELECT 'Ngày hội sách và văn hóa đọc', 'Văn hóa', 'Trưng bày sách, giao lưu tác giả và chia sẻ phương pháp đọc hiệu quả.', 'Thư viện Đại học Quy Nhơn', 'Đoàn Thanh niên', '2026-11-08 08:00:00', '2026-11-08 16:00:00', 200
    UNION ALL SELECT 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', 'Văn nghệ', 'Chương trình văn nghệ tri ân thầy cô do sinh viên các khoa biểu diễn.', 'Hội trường A, Đại học Quy Nhơn', 'Hội Sinh viên', '2026-11-22 18:00:00', '2026-11-22 20:30:00', 500
    UNION ALL SELECT 'Ngày hội việc làm và kết nối doanh nghiệp', 'Hướng nghiệp', 'Gặp gỡ doanh nghiệp, tìm hiểu vị trí tuyển dụng và cơ hội thực tập.', 'Quảng trường trung tâm, Đại học Quy Nhơn', 'Trung tâm Hỗ trợ sinh viên', '2026-12-15 08:00:00', '2026-12-15 16:00:00', 600
    UNION ALL SELECT 'Tập huấn an toàn thông tin cho sinh viên', 'Công nghệ', 'Nhận diện rủi ro trên mạng và thực hành bảo vệ tài khoản cá nhân.', 'Phòng máy 305, Đại học Quy Nhơn', 'Khoa Công nghệ thông tin', '2026-12-18 13:30:00', '2026-12-18 16:30:00', 90
    UNION ALL SELECT 'Giải bóng chuyền sinh viên mở rộng', 'Thể thao', 'Các đội sinh viên giao lưu và thi đấu vòng loại giải bóng chuyền.', 'Sân thể thao Đại học Quy Nhơn', 'Hội Sinh viên', '2026-12-22 07:00:00', '2026-12-22 17:00:00', 240
    UNION ALL SELECT 'Workshop phân tích dữ liệu với Python', 'Công nghệ', 'Làm quen với quy trình xử lý và trực quan hóa dữ liệu qua bài tập thực hành.', 'Phòng máy 302, Đại học Quy Nhơn', 'Câu lạc bộ Tin học', '2027-01-08 08:00:00', '2027-01-08 11:30:00', 70
    UNION ALL SELECT 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Sức khỏe', 'Tư vấn chăm sóc sức khỏe, dinh dưỡng và cân bằng học tập cho sinh viên.', 'Nhà đa năng, Đại học Quy Nhơn', 'Trạm Y tế trường', '2027-01-12 08:00:00', '2027-01-12 11:00:00', 150
    UNION ALL SELECT 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Sáng tạo', 'Sinh viên trình bày giải pháp sáng tạo phục vụ học tập và cộng đồng.', 'Hội trường B, Đại học Quy Nhơn', 'Đoàn Thanh niên', '2027-01-18 13:30:00', '2027-01-18 17:00:00', 180
    UNION ALL SELECT 'Chương trình Xuân tình nguyện', 'Tình nguyện', 'Tổ chức hoạt động thăm hỏi và trao quà tại các địa phương trong tỉnh.', 'Sảnh chính, Đại học Quy Nhơn', 'Đoàn Thanh niên', '2027-01-24 07:00:00', '2027-01-24 16:00:00', 100
    UNION ALL SELECT 'Giao lưu tiếng Anh và văn hóa quốc tế', 'Ngoại ngữ', 'Thực hành giao tiếp tiếng Anh qua các hoạt động giao lưu theo nhóm.', 'Phòng hội thảo A, Đại học Quy Nhơn', 'Câu lạc bộ Tiếng Anh', '2027-02-06 14:00:00', '2027-02-06 17:00:00', 100
) AS e
CROSS JOIN users organizer
CROSS JOIN users admin
WHERE organizer.email = 'organizer@qnu.edu.vn'
  AND admin.email = 'admin@qnu.edu.vn'
  AND NOT EXISTS (SELECT 1 FROM events existing WHERE existing.name = e.name);

-- Dang ky tham gia cho 20 sinh vien tai cac su kien da dien ra.
INSERT IGNORE INTO event_registrations
    (registration_code, student_id, event_id, phone, email, commitment_accepted, status, registered_at)
SELECT r.registration_code, s.id, e.id, s.phone, s.email, TRUE, 'REGISTERED',
       DATE_SUB(e.start_time, INTERVAL 3 DAY)
FROM (
    SELECT 'DK-2026-001' AS registration_code, '4551050101' AS student_code, 'Ngày hội tư vấn và định hướng nghề nghiệp' AS event_name
    UNION ALL SELECT 'DK-2026-002', '4551050102', 'Ngày hội tư vấn và định hướng nghề nghiệp'
    UNION ALL SELECT 'DK-2026-003', '4551050103', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn'
    UNION ALL SELECT 'DK-2026-004', '4551050104', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn'
    UNION ALL SELECT 'DK-2026-005', '4651050201', 'Hội thảo kỹ năng viết CV và phỏng vấn'
    UNION ALL SELECT 'DK-2026-006', '4651050202', 'Hội thảo kỹ năng viết CV và phỏng vấn'
    UNION ALL SELECT 'DK-2026-007', '4651050203', 'Giải chạy sinh viên khỏe'
    UNION ALL SELECT 'DK-2026-008', '4651050204', 'Giải chạy sinh viên khỏe'
    UNION ALL SELECT 'DK-2026-009', '4751050301', 'Ngày hội hiến máu tình nguyện'
    UNION ALL SELECT 'DK-2026-010', '4751050302', 'Ngày hội hiến máu tình nguyện'
    UNION ALL SELECT 'DK-2026-011', '4751050303', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên'
    UNION ALL SELECT 'DK-2026-012', '4751050304', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên'
    UNION ALL SELECT 'DK-2026-013', '4851050401', 'Tập huấn kỹ năng sơ cấp cứu cơ bản'
    UNION ALL SELECT 'DK-2026-014', '4851050402', 'Tập huấn kỹ năng sơ cấp cứu cơ bản'
    UNION ALL SELECT 'DK-2026-015', '4851050403', 'Ngày hội văn hóa các câu lạc bộ'
    UNION ALL SELECT 'DK-2026-016', '4851050404', 'Ngày hội văn hóa các câu lạc bộ'
    UNION ALL SELECT 'DK-2026-017', '4951050501', 'Workshop thiết kế giao diện người dùng'
    UNION ALL SELECT 'DK-2026-018', '4951050502', 'Workshop thiết kế giao diện người dùng'
    UNION ALL SELECT 'DK-2026-019', '4951050503', 'Hội thảo du lịch xanh Bình Định'
    UNION ALL SELECT 'DK-2026-020', '4951050504', 'Hội thảo du lịch xanh Bình Định'
) AS r
JOIN students s ON s.student_code = r.student_code
JOIN events e ON e.name = r.event_name;

INSERT IGNORE INTO attendance_records
    (registration_id, status, method, checked_in_at, marked_by)
SELECT reg.id, 'PRESENT', 'ONSITE', DATE_ADD(e.start_time, INTERVAL 10 MINUTE), organizer.id
FROM event_registrations reg
JOIN events e ON e.id = reg.event_id
CROSS JOIN users organizer
WHERE organizer.email = 'organizer@qnu.edu.vn'
  AND reg.registration_code BETWEEN 'DK-2026-001' AND 'DK-2026-020';

INSERT IGNORE INTO event_reviews
    (registration_id, rating, good_points, comment, is_anonymous, status, submitted_at)
SELECT reg.id, review.rating, review.good_points, review.comment, FALSE, 'VISIBLE',
       DATE_ADD(e.end_time, INTERVAL 1 DAY)
FROM (
    SELECT 'DK-2026-001' AS registration_code, 'Ngày hội tư vấn và định hướng nghề nghiệp' AS event_name, 5 AS rating, JSON_ARRAY('Nội dung thiết thực', 'Diễn giả nhiệt tình') AS good_points, 'Buổi tư vấn giúp tôi hiểu rõ hơn về các vị trí phù hợp với ngành học.' AS comment
    UNION ALL SELECT 'DK-2026-002', 'Ngày hội tư vấn và định hướng nghề nghiệp', 5, JSON_ARRAY('Thông tin tuyển dụng hữu ích', 'Có thời gian trao đổi'), 'Tôi hiểu rõ hơn về cơ hội việc làm và cách chuẩn bị cho quá trình ứng tuyển.'
    UNION ALL SELECT 'DK-2026-003', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 5, JSON_ARRAY('Hoạt động ý nghĩa', 'Có hướng dẫn phân loại rác'), 'Mọi người phối hợp tốt và cùng thu gom rác, giữ gìn bãi biển Quy Nhơn sạch đẹp.'
    UNION ALL SELECT 'DK-2026-004', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 4, JSON_ARRAY('Không khí tích cực', 'Tổ chức chu đáo'), 'Hoạt động thiết thực, tôi mong sẽ có thêm những buổi tình nguyện như thế này.'
    UNION ALL SELECT 'DK-2026-005', 'Hội thảo kỹ năng viết CV và phỏng vấn', 5, JSON_ARRAY('Nhiều kiến thức hữu ích', 'Có phần thực hành'), 'Phần góp ý CV rất cụ thể, tôi đã biết cách trình bày kinh nghiệm tốt hơn.'
    UNION ALL SELECT 'DK-2026-006', 'Hội thảo kỹ năng viết CV và phỏng vấn', 4, JSON_ARRAY('Khách mời giàu kinh nghiệm', 'Trao đổi cởi mở'), 'Các ví dụ phỏng vấn thực tế giúp tôi tự tin hơn khi chuẩn bị ứng tuyển.'
    UNION ALL SELECT 'DK-2026-007', 'Giải chạy sinh viên khỏe', 5, JSON_ARRAY('Đường chạy đẹp', 'Cổ vũ sôi nổi'), 'Giải chạy được tổ chức tốt và tạo động lực rèn luyện sức khỏe.'
    UNION ALL SELECT 'DK-2026-008', 'Giải chạy sinh viên khỏe', 4, JSON_ARRAY('Không khí hào hứng', 'Có nhiều bạn tham gia'), 'Đây là hoạt động thể thao vui và giúp sinh viên có thêm động lực vận động.'
    UNION ALL SELECT 'DK-2026-009', 'Ngày hội hiến máu tình nguyện', 5, JSON_ARRAY('Quy trình nhanh', 'Nhân viên thân thiện'), 'Được tư vấn rõ ràng trước khi hiến máu, tôi sẽ tiếp tục tham gia.'
    UNION ALL SELECT 'DK-2026-010', 'Ngày hội hiến máu tình nguyện', 4, JSON_ARRAY('Hướng dẫn an toàn', 'Hoạt động có ý nghĩa'), 'Nhân viên y tế hướng dẫn chu đáo và tạo cảm giác yên tâm khi tham gia.'
    UNION ALL SELECT 'DK-2026-011', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 5, JSON_ARRAY('Khách mời giàu kinh nghiệm', 'Trao đổi cởi mở'), 'Chia sẻ thực tế giúp tôi có thêm góc nhìn về việc bắt đầu một dự án.'
    UNION ALL SELECT 'DK-2026-012', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 4, JSON_ARRAY('Nội dung thiết thực', 'Có thời gian hỏi đáp'), 'Tọa đàm giúp tôi hiểu thêm về cách phát triển ý tưởng khởi nghiệp.'
    UNION ALL SELECT 'DK-2026-013', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 4, JSON_ARRAY('Hướng dẫn dễ hiểu', 'Thực hành hữu ích'), 'Nội dung sơ cấp cứu cần thiết và được hướng dẫn dễ áp dụng.'
    UNION ALL SELECT 'DK-2026-014', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 5, JSON_ARRAY('Thực hành cụ thể', 'Giảng viên tận tình'), 'Buổi tập huấn giúp tôi biết cách xử lý ban đầu trong một số tình huống khẩn cấp.'
    UNION ALL SELECT 'DK-2026-015', 'Ngày hội văn hóa các câu lạc bộ', 4, JSON_ARRAY('Nhiều câu lạc bộ tham gia', 'Không gian vui vẻ'), 'Tôi tìm được câu lạc bộ phù hợp và làm quen thêm nhiều bạn mới.'
    UNION ALL SELECT 'DK-2026-016', 'Ngày hội văn hóa các câu lạc bộ', 5, JSON_ARRAY('Hoạt động giao lưu bổ ích', 'Tổ chức tốt'), 'Ngày hội giúp tôi hiểu thêm về các câu lạc bộ và hoạt động trong trường.'
    UNION ALL SELECT 'DK-2026-017', 'Workshop thiết kế giao diện người dùng', 5, JSON_ARRAY('Bài tập thực tế', 'Giảng viên hỗ trợ tốt'), 'Buổi thực hành giúp tôi hiểu rõ hơn quy trình thiết kế giao diện.'
    UNION ALL SELECT 'DK-2026-018', 'Workshop thiết kế giao diện người dùng', 4, JSON_ARRAY('Bài tập rõ ràng', 'Phản hồi cụ thể'), 'Tôi tự tin hơn khi xây dựng nguyên mẫu giao diện sau buổi workshop.'
    UNION ALL SELECT 'DK-2026-019', 'Hội thảo du lịch xanh Bình Định', 5, JSON_ARRAY('Chủ đề gần gũi', 'Thảo luận sôi nổi'), 'Thông tin về du lịch xanh tại Bình Định rất hữu ích cho việc học của tôi.'
    UNION ALL SELECT 'DK-2026-020', 'Hội thảo du lịch xanh Bình Định', 4, JSON_ARRAY('Ví dụ địa phương hữu ích', 'Diễn giả chia sẻ thực tế'), 'Buổi hội thảo giúp tôi hiểu hơn về du lịch bền vững và giá trị địa phương.'
) AS review
JOIN event_registrations reg ON reg.registration_code = review.registration_code
JOIN events e ON e.id = reg.event_id AND e.name = review.event_name;

INSERT IGNORE INTO event_attendance_reports
    (event_id, submitted_by, total_count, present_count, late_count, absent_count)
SELECT e.id, organizer.id, COUNT(att.id),
       SUM(CASE WHEN att.status = 'PRESENT' THEN 1 ELSE 0 END),
       SUM(CASE WHEN att.status = 'LATE' THEN 1 ELSE 0 END),
       SUM(CASE WHEN att.status = 'ABSENT' THEN 1 ELSE 0 END)
FROM events e
JOIN event_registrations reg ON reg.event_id = e.id
JOIN attendance_records att ON att.registration_id = reg.id
CROSS JOIN users organizer
WHERE organizer.email = 'organizer@qnu.edu.vn'
  AND e.name IN (
      'Ngày hội tư vấn và định hướng nghề nghiệp',
      'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn',
      'Hội thảo kỹ năng viết CV và phỏng vấn',
      'Giải chạy sinh viên khỏe',
      'Ngày hội hiến máu tình nguyện',
      'Tọa đàm khởi nghiệp từ ý tưởng sinh viên',
      'Tập huấn kỹ năng sơ cấp cứu cơ bản',
      'Ngày hội văn hóa các câu lạc bộ',
      'Workshop thiết kế giao diện người dùng',
      'Hội thảo du lịch xanh Bình Định'
  )
GROUP BY e.id, organizer.id;

-- Tin tuc va thong bao noi bo.
INSERT INTO admin_news (title, content, author_id, created_at, updated_at)
SELECT n.title, n.content, admin.id,
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL n.days_ago DAY),
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL n.days_ago DAY)
FROM (
    SELECT 'Đại học Quy Nhơn tổ chức ngày hội việc làm năm 2026' AS title, 'Ngày hội việc làm là dịp để sinh viên gặp gỡ doanh nghiệp, tìm hiểu nhu cầu tuyển dụng và chuẩn bị cho quá trình thực tập, ứng tuyển.' AS content, 2 AS days_ago
    UNION ALL SELECT 'Sinh viên tham gia hoạt động Chủ nhật xanh tại Quy Nhơn', 'Các tình nguyện viên đã cùng thu gom rác, phân loại vật liệu và lan tỏa thông điệp bảo vệ môi trường biển.', 5
    UNION ALL SELECT 'Mở đăng ký chương trình tư vấn sức khỏe sinh viên', 'Sinh viên có thể đăng ký tư vấn về dinh dưỡng, giấc ngủ và cách duy trì sức khỏe trong thời gian học tập.', 8
    UNION ALL SELECT 'Câu lạc bộ Tin học tổ chức workshop thiết kế giao diện', 'Workshop giới thiệu các bước nghiên cứu người dùng, phác thảo và hoàn thiện nguyên mẫu giao diện ứng dụng.', 11
    UNION ALL SELECT 'Thông báo lịch hoạt động các câu lạc bộ học kỳ mới', 'Các câu lạc bộ cập nhật lịch sinh hoạt và thông tin tuyển thành viên tại khu vực quảng trường trung tâm.', 14
    UNION ALL SELECT 'Tọa đàm khởi nghiệp chia sẻ kinh nghiệm thực tế', 'Khách mời là các cựu sinh viên và đại diện doanh nghiệp sẽ trao đổi về quá trình phát triển ý tưởng kinh doanh.', 17
    UNION ALL SELECT 'Hội Sinh viên phát động giải chạy sinh viên khỏe', 'Giải chạy khuyến khích sinh viên rèn luyện thể chất và tham gia các hoạt động giao lưu lành mạnh.', 20
    UNION ALL SELECT 'Hướng dẫn đăng ký tham gia hiến máu tình nguyện', 'Sinh viên vui lòng đọc hướng dẫn sức khỏe và mang theo giấy tờ tùy thân khi đến điểm tiếp nhận.', 23
    UNION ALL SELECT 'Thư viện giới thiệu tuần lễ văn hóa đọc', 'Tuần lễ có hoạt động giới thiệu sách, giao lưu và chia sẻ phương pháp đọc hiệu quả dành cho sinh viên.', 26
    UNION ALL SELECT 'Tập huấn sơ cấp cứu cơ bản dành cho sinh viên', 'Chương trình cung cấp kiến thức nhận biết tình huống khẩn cấp và các bước sơ cấp cứu ban đầu.', 29
    UNION ALL SELECT 'Sinh viên tìm hiểu cơ hội thực tập tại doanh nghiệp', 'Buổi tư vấn giúp sinh viên nắm rõ yêu cầu hồ sơ, kỹ năng phỏng vấn và các vị trí thực tập đang tuyển.', 32
    UNION ALL SELECT 'Cuộc thi ý tưởng sáng tạo sinh viên nhận hồ sơ', 'Ban tổ chức tiếp nhận các giải pháp hướng đến cải thiện hoạt động học tập và phục vụ cộng đồng.', 35
    UNION ALL SELECT 'Chương trình giao lưu tiếng Anh trở lại trong tháng này', 'Người tham gia sẽ thực hành giao tiếp theo nhóm trong không khí thân thiện, phù hợp với nhiều trình độ.', 38
    UNION ALL SELECT 'Hội thảo du lịch xanh giới thiệu tiềm năng địa phương', 'Chương trình thảo luận về du lịch có trách nhiệm và việc gìn giữ các giá trị văn hóa, thiên nhiên tại Bình Định.', 41
    UNION ALL SELECT 'Thông tin lịch thi đấu giải bóng chuyền sinh viên', 'Các đội đăng ký vui lòng có mặt đúng giờ để hoàn tất thủ tục và tham dự buổi phổ biến điều lệ.', 44
    UNION ALL SELECT 'Sinh viên tham gia giao lưu âm nhạc tri ân thầy cô', 'Chương trình văn nghệ do sinh viên các khoa chuẩn bị với nhiều tiết mục ca múa nhạc và biểu diễn nhạc cụ.', 47
    UNION ALL SELECT 'Hướng dẫn an toàn thông tin cho tài khoản sinh viên', 'Nhà trường khuyến nghị sử dụng mật khẩu riêng, bật xác thực nhiều bước và không chia sẻ mã xác minh.', 50
    UNION ALL SELECT 'Trung tâm hỗ trợ sinh viên cập nhật lịch tư vấn', 'Sinh viên có thể liên hệ trung tâm để được hỗ trợ về học tập, hoạt động ngoại khóa và kết nối doanh nghiệp.', 53
    UNION ALL SELECT 'Ngày hội văn hóa tạo không gian kết nối các câu lạc bộ', 'Các gian hàng giới thiệu hoạt động, dự án cộng đồng và cơ hội tham gia dành cho sinh viên trong trường.', 56
    UNION ALL SELECT 'Thông báo đăng ký chương trình Xuân tình nguyện', 'Tình nguyện viên đăng ký theo nhóm và tham dự buổi hướng dẫn trước khi chương trình bắt đầu.', 59
) AS n
CROSS JOIN users admin
WHERE admin.email = 'admin@qnu.edu.vn'
  AND NOT EXISTS (SELECT 1 FROM admin_news existing WHERE existing.title = n.title);

INSERT INTO training_scores
    (student_id, school_year, semester, score, rank_name, eligible)
SELECT s.id, '2025-2026', 'HK1', scores.score, scores.rank_name, scores.score >= 65
FROM (
    SELECT '4551050101' AS student_code, 88.50 AS score, 'Tốt' AS rank_name
    UNION ALL SELECT '4551050102', 92.00, 'Xuất sắc'
    UNION ALL SELECT '4551050103', 79.50, 'Khá'
    UNION ALL SELECT '4551050104', 86.00, 'Tốt'
    UNION ALL SELECT '4651050201', 90.50, 'Xuất sắc'
    UNION ALL SELECT '4651050202', 83.00, 'Tốt'
    UNION ALL SELECT '4651050203', 75.50, 'Khá'
    UNION ALL SELECT '4651050204', 94.00, 'Xuất sắc'
    UNION ALL SELECT '4751050301', 81.00, 'Tốt'
    UNION ALL SELECT '4751050302', 87.50, 'Tốt'
    UNION ALL SELECT '4751050303', 72.00, 'Khá'
    UNION ALL SELECT '4751050304', 91.00, 'Xuất sắc'
    UNION ALL SELECT '4851050401', 84.50, 'Tốt'
    UNION ALL SELECT '4851050402', 77.00, 'Khá'
    UNION ALL SELECT '4851050403', 89.00, 'Tốt'
    UNION ALL SELECT '4851050404', 95.50, 'Xuất sắc'
    UNION ALL SELECT '4951050501', 80.00, 'Khá'
    UNION ALL SELECT '4951050502', 86.50, 'Tốt'
    UNION ALL SELECT '4951050503', 74.00, 'Khá'
    UNION ALL SELECT '4951050504', 90.00, 'Xuất sắc'
) AS scores
JOIN students s ON s.student_code = scores.student_code
WHERE NOT EXISTS (
    SELECT 1 FROM training_scores existing
    WHERE existing.student_id = s.id
      AND existing.school_year = '2025-2026'
      AND existing.semester = 'HK1'
);

INSERT INTO training_score_activities
    (training_score_id, event_id, activity_name, organizer, points, occurred_at)
SELECT score.id, e.id, activity.activity_name, activity.organizer, activity.points, e.start_time
FROM (
    SELECT '4551050101' AS student_code, 'Ngày hội tư vấn và định hướng nghề nghiệp' AS event_name, 'Tham gia ngày hội tư vấn nghề nghiệp' AS activity_name, 'Trung tâm Hỗ trợ sinh viên' AS organizer, 5.00 AS points
    UNION ALL SELECT '4551050102', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia ngày hội tư vấn nghề nghiệp', 'Trung tâm Hỗ trợ sinh viên', 5.00
    UNION ALL SELECT '4551050103', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tình nguyện làm sạch bãi biển', 'Đoàn Thanh niên', 8.00
    UNION ALL SELECT '4551050104', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tình nguyện làm sạch bãi biển', 'Đoàn Thanh niên', 8.00
    UNION ALL SELECT '4651050201', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia hội thảo kỹ năng nghề nghiệp', 'Trung tâm Hỗ trợ sinh viên', 5.00
    UNION ALL SELECT '4651050202', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia hội thảo kỹ năng nghề nghiệp', 'Trung tâm Hỗ trợ sinh viên', 5.00
    UNION ALL SELECT '4651050203', 'Giải chạy sinh viên khỏe', 'Tham gia giải chạy sinh viên', 'Hội Sinh viên', 6.00
    UNION ALL SELECT '4651050204', 'Giải chạy sinh viên khỏe', 'Tham gia giải chạy sinh viên', 'Hội Sinh viên', 6.00
    UNION ALL SELECT '4751050301', 'Ngày hội hiến máu tình nguyện', 'Tham gia hiến máu tình nguyện', 'Đoàn Thanh niên', 10.00
    UNION ALL SELECT '4751050302', 'Ngày hội hiến máu tình nguyện', 'Tham gia hiến máu tình nguyện', 'Đoàn Thanh niên', 10.00
    UNION ALL SELECT '4751050303', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham dự tọa đàm khởi nghiệp', 'Câu lạc bộ Khởi nghiệp', 5.00
    UNION ALL SELECT '4751050304', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham dự tọa đàm khởi nghiệp', 'Câu lạc bộ Khởi nghiệp', 5.00
    UNION ALL SELECT '4851050401', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Hoàn thành tập huấn sơ cấp cứu', 'Phòng Công tác sinh viên', 6.00
    UNION ALL SELECT '4851050402', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Hoàn thành tập huấn sơ cấp cứu', 'Phòng Công tác sinh viên', 6.00
    UNION ALL SELECT '4851050403', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia ngày hội câu lạc bộ', 'Hội Sinh viên', 5.00
    UNION ALL SELECT '4851050404', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia ngày hội câu lạc bộ', 'Hội Sinh viên', 5.00
    UNION ALL SELECT '4951050501', 'Workshop thiết kế giao diện người dùng', 'Hoàn thành workshop thiết kế giao diện', 'Câu lạc bộ Tin học', 6.00
    UNION ALL SELECT '4951050502', 'Workshop thiết kế giao diện người dùng', 'Hoàn thành workshop thiết kế giao diện', 'Câu lạc bộ Tin học', 6.00
    UNION ALL SELECT '4951050503', 'Hội thảo du lịch xanh Bình Định', 'Tham dự hội thảo du lịch xanh', 'Khoa Khoa học xã hội và nhân văn', 5.00
    UNION ALL SELECT '4951050504', 'Hội thảo du lịch xanh Bình Định', 'Tham dự hội thảo du lịch xanh', 'Khoa Khoa học xã hội và nhân văn', 5.00
) AS activity
JOIN students s ON s.student_code = activity.student_code
JOIN training_scores score
  ON score.student_id = s.id
 AND score.school_year = '2025-2026'
 AND score.semester = 'HK1'
JOIN events e ON e.name = activity.event_name
WHERE NOT EXISTS (
    SELECT 1 FROM training_score_activities existing
    WHERE existing.training_score_id = score.id
      AND existing.activity_name = activity.activity_name
);

INSERT INTO notifications
    (user_id, event_id, created_by, title, type, content, is_read, read_at, created_at)
SELECT u.id, e.id, admin.id, n.title, 'EVENT_UPDATE', n.content, TRUE,
       CURRENT_TIMESTAMP, DATE_ADD(e.end_time, INTERVAL 2 HOUR)
FROM (
    SELECT 'minh4551050101@st.qnu.edu.vn' AS email, 'Ngày hội tư vấn và định hướng nghề nghiệp' AS event_name, 'Cảm ơn bạn đã tham gia ngày hội tư vấn nghề nghiệp' AS title, 'Thông tin xác nhận điểm danh và cảm ơn sinh viên đã đồng hành cùng chương trình.' AS content
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tài liệu sau ngày hội tư vấn nghề nghiệp', 'Sinh viên có thể liên hệ Trung tâm Hỗ trợ sinh viên để nhận thêm thông tin về các vị trí thực tập.'
    UNION ALL SELECT 'hoang4551050103@st.qnu.edu.vn', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Cảm ơn bạn đã tham gia Chủ nhật xanh', 'Cảm ơn sinh viên đã chung tay giữ gìn môi trường biển Quy Nhơn.'
    UNION ALL SELECT 'thao4551050104@st.qnu.edu.vn', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Xác nhận tham gia hoạt động tình nguyện', 'Hoạt động tình nguyện của bạn đã được ghi nhận trong hệ thống.'
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tài liệu hội thảo kỹ năng nghề nghiệp', 'Cảm ơn bạn đã tham dự. Hãy tiếp tục cập nhật CV trước khi ứng tuyển.'
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Cảm ơn bạn đã tham gia hội thảo', 'Thông tin tham gia hội thảo kỹ năng nghề nghiệp đã được ghi nhận.'
    UNION ALL SELECT 'khanh4651050203@st.qnu.edu.vn', 'Giải chạy sinh viên khỏe', 'Kết quả ghi nhận giải chạy sinh viên', 'Cảm ơn bạn đã góp mặt tại hoạt động rèn luyện thể thao của trường.'
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Giải chạy sinh viên khỏe', 'Cảm ơn bạn đã tham gia giải chạy', 'Chúc mừng bạn đã hoàn thành hoạt động chạy bộ sinh viên.'
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Ngày hội hiến máu tình nguyện', 'Cảm ơn bạn đã tham gia hiến máu', 'Cảm ơn nghĩa cử sẻ chia của bạn tại ngày hội hiến máu tình nguyện.'
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Ngày hội hiến máu tình nguyện', 'Thông tin sau ngày hội hiến máu', 'Hãy lưu ý nghỉ ngơi và thực hiện hướng dẫn chăm sóc sức khỏe sau khi hiến máu.'
    UNION ALL SELECT 'phuc4751050303@st.qnu.edu.vn', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tài liệu tọa đàm khởi nghiệp', 'Cảm ơn bạn đã tham gia trao đổi về các ý tưởng khởi nghiệp sinh viên.'
    UNION ALL SELECT 'yen4751050304@st.qnu.edu.vn', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Cảm ơn bạn đã tham gia tọa đàm', 'Thông tin tham dự tọa đàm khởi nghiệp đã được lưu vào hồ sơ hoạt động.'
    UNION ALL SELECT 'duy4851050401@st.qnu.edu.vn', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Xác nhận hoàn thành tập huấn sơ cấp cứu', 'Cảm ơn bạn đã hoàn thành buổi tập huấn kỹ năng sơ cấp cứu cơ bản.'
    UNION ALL SELECT 'trang4851050402@st.qnu.edu.vn', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Tài liệu tập huấn sơ cấp cứu', 'Các nội dung chính của buổi tập huấn đã được ghi nhận trong hệ thống.'
    UNION ALL SELECT 'long4851050403@st.qnu.edu.vn', 'Ngày hội văn hóa các câu lạc bộ', 'Cảm ơn bạn đã tham gia ngày hội câu lạc bộ', 'Chúc bạn có nhiều trải nghiệm thú vị cùng câu lạc bộ đã chọn.'
    UNION ALL SELECT 'chi4851050404@st.qnu.edu.vn', 'Ngày hội văn hóa các câu lạc bộ', 'Thông tin hoạt động câu lạc bộ', 'Sinh viên vui lòng theo dõi lịch sinh hoạt tiếp theo từ câu lạc bộ.'
    UNION ALL SELECT 'kiet4951050501@st.qnu.edu.vn', 'Workshop thiết kế giao diện người dùng', 'Cảm ơn bạn đã tham gia workshop thiết kế', 'Bài thực hành và nội dung trao đổi trong workshop đã được ghi nhận.'
    UNION ALL SELECT 'anh4951050502@st.qnu.edu.vn', 'Workshop thiết kế giao diện người dùng', 'Tài liệu workshop thiết kế giao diện', 'Cảm ơn bạn đã tham gia và đóng góp ý kiến trong buổi workshop.'
    UNION ALL SELECT 'quan4951050503@st.qnu.edu.vn', 'Hội thảo du lịch xanh Bình Định', 'Cảm ơn bạn đã tham dự hội thảo du lịch xanh', 'Hy vọng những chia sẻ về du lịch bền vững sẽ hữu ích cho việc học của bạn.'
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Hội thảo du lịch xanh Bình Định', 'Tài liệu hội thảo du lịch xanh', 'Thông tin tham dự hội thảo đã được cập nhật vào hồ sơ hoạt động.'
) AS n
JOIN users u ON u.email = n.email
JOIN events e ON e.name = n.event_name
CROSS JOIN users admin
WHERE admin.email = 'admin@qnu.edu.vn'
  AND NOT EXISTS (
      SELECT 1 FROM notifications existing
      WHERE existing.user_id = u.id
        AND existing.event_id = e.id
        AND existing.title = n.title
  );

-- =====================================================================
-- PHAN BO SUNG: du lieu da dang de cac bieu do thong ke khong bi phang.
-- =====================================================================

-- 1. Su kien da dien ra bo sung.
INSERT INTO events
    (name, cover_text, description, location, organizer_unit, organizer_id,
     start_time, end_time, max_participants, status, created_by)
SELECT e.name, e.cover_text, e.description, e.location, e.organizer_unit,
       organizer.id, e.start_time, e.end_time, e.max_participants, 'PUBLISHED', admin.id
FROM (
    SELECT 'Cuộc thi lập trình sinh viên QNU' AS name, 'Công nghệ' AS cover_text, 'Sinh viên thi giải thuật theo đội và giao lưu kinh nghiệm lập trình.' AS description, 'Phòng máy 305, Đại học Quy Nhơn' AS location, 'Khoa Công nghệ thông tin' AS organizer_unit, '2026-03-21 07:30:00' AS start_time, '2026-03-21 11:30:00' AS end_time, 30 AS max_participants
    UNION ALL SELECT 'Talkshow quản lý tài chính cá nhân', 'Kỹ năng', 'Chia sẻ cách lập ngân sách, tiết kiệm và chi tiêu hợp lý khi đi học.', 'Phòng hội thảo A, Đại học Quy Nhơn', 'Câu lạc bộ Khởi nghiệp', '2026-03-28 14:00:00', '2026-03-28 16:30:00', 25
    UNION ALL SELECT 'Đêm nhạc acoustic sinh viên', 'Văn nghệ', 'Đêm nhạc giao lưu của các ban nhạc và giọng ca sinh viên.', 'Quảng trường trung tâm, Đại học Quy Nhơn', 'Hội Sinh viên', '2026-04-25 18:30:00', '2026-04-25 21:00:00', 20
    UNION ALL SELECT 'Chiến dịch đổi rác lấy cây xanh', 'Tình nguyện', 'Thu gom vật liệu tái chế để đổi cây xanh và tuyên truyền phân loại rác.', 'Sảnh chính, Đại học Quy Nhơn', 'Đoàn Thanh niên', '2026-06-05 07:00:00', '2026-06-05 10:30:00', 40
    UNION ALL SELECT 'Chào đón tân sinh viên', 'Giao lưu', 'Giới thiệu môi trường học tập và các hoạt động dành cho tân sinh viên.', 'Hội trường A, Đại học Quy Nhơn', 'Hội Sinh viên', '2026-09-05 08:00:00', '2026-09-05 11:00:00', 20
    UNION ALL SELECT 'Seminar phương pháp nghiên cứu khoa học', 'Học thuật', 'Hướng dẫn chọn đề tài, tìm tài liệu và trình bày kết quả nghiên cứu.', 'Phòng hội thảo A, Đại học Quy Nhơn', 'Phòng Quản lý khoa học', '2026-09-26 14:00:00', '2026-09-26 16:30:00', 30
    UNION ALL SELECT 'Giải cầu lông sinh viên', 'Thể thao', 'Thi đấu đơn và đôi giữa sinh viên các khoa.', 'Nhà đa năng, Đại học Quy Nhơn', 'Hội Sinh viên', '2026-10-03 07:00:00', '2026-10-03 16:00:00', 24
    UNION ALL SELECT 'Chương trình chào mừng ngày Phụ nữ Việt Nam', 'Văn hóa', 'Hoạt động giao lưu, thi cắm hoa và biểu diễn văn nghệ.', 'Hội trường B, Đại học Quy Nhơn', 'Đoàn Thanh niên', '2026-10-19 18:00:00', '2026-10-19 20:30:00', 22
    UNION ALL SELECT 'Workshop kỹ năng thuyết trình', 'Kỹ năng', 'Thực hành xây dựng bài nói và trình bày trước đám đông.', 'Phòng hội thảo A, Đại học Quy Nhơn', 'Trung tâm Hỗ trợ sinh viên', '2026-10-31 08:00:00', '2026-10-31 11:00:00', 18
) AS e
CROSS JOIN users organizer
CROSS JOIN users admin
WHERE organizer.email = 'organizer@qnu.edu.vn'
  AND admin.email = 'admin@qnu.edu.vn'
  AND NOT EXISTS (SELECT 1 FROM events existing WHERE existing.name = e.name);

-- 2. Dang ky tham gia.
INSERT IGNORE INTO event_registrations
    (registration_code, student_id, event_id, phone, email, commitment_accepted, status, registered_at)
SELECT r.registration_code, s.id, e.id, s.phone, s.email, TRUE, 'REGISTERED', r.registered_at
FROM (
    SELECT 'DK-2026-101' AS registration_code, '4651050202' AS student_code, 'Ngày hội tư vấn và định hướng nghề nghiệp' AS event_name, '2026-01-29 07:08:00' AS registered_at
    UNION ALL SELECT 'DK-2026-102', '4951050504', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-28 02:47:00'
    UNION ALL SELECT 'DK-2026-103', '4851050403', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-31 03:38:00'
    UNION ALL SELECT 'DK-2026-104', '4851050404', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-02-01 01:13:00'
    UNION ALL SELECT 'DK-2026-105', '4751050302', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-27 06:14:00'
    UNION ALL SELECT 'DK-2026-106', '4851050401', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-02-02 06:25:00'
    UNION ALL SELECT 'DK-2026-107', '4751050301', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-02-03 03:31:00'
    UNION ALL SELECT 'DK-2026-108', '4751050304', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-02-07 22:41:00'
    UNION ALL SELECT 'DK-2026-109', '4551050104', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-02-12 02:37:00'
    UNION ALL SELECT 'DK-2026-110', '4851050402', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-29 01:55:00'
    UNION ALL SELECT 'DK-2026-111', '4651050201', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-30 22:25:00'
    UNION ALL SELECT 'DK-2026-112', '4951050502', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-28 06:33:00'
    UNION ALL SELECT 'DK-2026-113', '4751050303', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-26 22:04:00'
    UNION ALL SELECT 'DK-2026-114', '4651050204', 'Ngày hội tư vấn và định hướng nghề nghiệp', '2026-01-28 01:02:00'
    UNION ALL SELECT 'DK-2026-115', '4551050102', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-03-02 23:34:00'
    UNION ALL SELECT 'DK-2026-116', '4551050101', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-03-04 05:37:00'
    UNION ALL SELECT 'DK-2026-117', '4651050204', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-02-23 00:31:00'
    UNION ALL SELECT 'DK-2026-118', '4751050301', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-03-06 05:58:00'
    UNION ALL SELECT 'DK-2026-119', '4851050404', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-02-19 00:47:00'
    UNION ALL SELECT 'DK-2026-120', '4851050403', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-02-24 23:10:00'
    UNION ALL SELECT 'DK-2026-121', '4851050402', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-03-02 23:01:00'
    UNION ALL SELECT 'DK-2026-122', '4651050201', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-03-01 03:53:00'
    UNION ALL SELECT 'DK-2026-123', '4951050503', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', '2026-02-18 03:03:00'
    UNION ALL SELECT 'DK-2026-124', '4751050302', 'Cuộc thi lập trình sinh viên QNU', '2026-03-09 05:14:00'
    UNION ALL SELECT 'DK-2026-125', '4551050101', 'Cuộc thi lập trình sinh viên QNU', '2026-03-11 06:30:00'
    UNION ALL SELECT 'DK-2026-126', '4851050404', 'Cuộc thi lập trình sinh viên QNU', '2026-03-06 03:04:00'
    UNION ALL SELECT 'DK-2026-127', '4751050304', 'Cuộc thi lập trình sinh viên QNU', '2026-03-19 07:24:00'
    UNION ALL SELECT 'DK-2026-128', '4551050102', 'Cuộc thi lập trình sinh viên QNU', '2026-03-12 07:11:00'
    UNION ALL SELECT 'DK-2026-129', '4851050401', 'Cuộc thi lập trình sinh viên QNU', '2026-03-16 05:47:00'
    UNION ALL SELECT 'DK-2026-130', '4551050103', 'Cuộc thi lập trình sinh viên QNU', '2026-03-08 01:41:00'
    UNION ALL SELECT 'DK-2026-131', '4851050402', 'Cuộc thi lập trình sinh viên QNU', '2026-03-04 21:50:00'
    UNION ALL SELECT 'DK-2026-132', '4951050503', 'Cuộc thi lập trình sinh viên QNU', '2026-03-18 01:10:00'
    UNION ALL SELECT 'DK-2026-133', '4651050201', 'Cuộc thi lập trình sinh viên QNU', '2026-03-12 22:01:00'
    UNION ALL SELECT 'DK-2026-134', '4551050104', 'Cuộc thi lập trình sinh viên QNU', '2026-03-06 05:47:00'
    UNION ALL SELECT 'DK-2026-135', '4651050203', 'Cuộc thi lập trình sinh viên QNU', '2026-03-07 22:47:00'
    UNION ALL SELECT 'DK-2026-136', '4951050504', 'Cuộc thi lập trình sinh viên QNU', '2026-03-11 01:12:00'
    UNION ALL SELECT 'DK-2026-137', '4751050301', 'Cuộc thi lập trình sinh viên QNU', '2026-03-08 06:43:00'
    UNION ALL SELECT 'DK-2026-138', '4851050403', 'Cuộc thi lập trình sinh viên QNU', '2026-03-06 07:12:00'
    UNION ALL SELECT 'DK-2026-139', '4651050204', 'Cuộc thi lập trình sinh viên QNU', '2026-03-09 02:44:00'
    UNION ALL SELECT 'DK-2026-140', '4951050502', 'Cuộc thi lập trình sinh viên QNU', '2026-03-16 02:41:00'
    UNION ALL SELECT 'DK-2026-141', '4651050204', 'Talkshow quản lý tài chính cá nhân', '2026-03-14 10:13:00'
    UNION ALL SELECT 'DK-2026-142', '4651050201', 'Talkshow quản lý tài chính cá nhân', '2026-03-26 04:19:00'
    UNION ALL SELECT 'DK-2026-143', '4651050202', 'Talkshow quản lý tài chính cá nhân', '2026-03-11 07:38:00'
    UNION ALL SELECT 'DK-2026-144', '4951050501', 'Talkshow quản lý tài chính cá nhân', '2026-03-21 05:59:00'
    UNION ALL SELECT 'DK-2026-145', '4851050403', 'Talkshow quản lý tài chính cá nhân', '2026-03-21 08:26:00'
    UNION ALL SELECT 'DK-2026-146', '4551050104', 'Talkshow quản lý tài chính cá nhân', '2026-03-22 11:59:00'
    UNION ALL SELECT 'DK-2026-147', '4851050403', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-30 08:04:00'
    UNION ALL SELECT 'DK-2026-148', '4851050401', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-29 10:21:00'
    UNION ALL SELECT 'DK-2026-149', '4551050102', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-27 03:48:00'
    UNION ALL SELECT 'DK-2026-150', '4651050204', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-06 07:13:00'
    UNION ALL SELECT 'DK-2026-151', '4951050502', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-31 12:10:00'
    UNION ALL SELECT 'DK-2026-152', '4951050504', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-02 06:14:00'
    UNION ALL SELECT 'DK-2026-153', '4551050104', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-06 04:50:00'
    UNION ALL SELECT 'DK-2026-154', '4851050404', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-02 10:09:00'
    UNION ALL SELECT 'DK-2026-155', '4851050402', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-06 04:41:00'
    UNION ALL SELECT 'DK-2026-156', '4751050302', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-07 09:12:00'
    UNION ALL SELECT 'DK-2026-157', '4751050304', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-27 07:05:00'
    UNION ALL SELECT 'DK-2026-158', '4751050301', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-10 04:45:00'
    UNION ALL SELECT 'DK-2026-159', '4551050101', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-31 07:09:00'
    UNION ALL SELECT 'DK-2026-160', '4751050303', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-04-07 05:32:00'
    UNION ALL SELECT 'DK-2026-161', '4651050203', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-25 10:03:00'
    UNION ALL SELECT 'DK-2026-162', '4551050103', 'Hội thảo kỹ năng viết CV và phỏng vấn', '2026-03-30 08:27:00'
    UNION ALL SELECT 'DK-2026-163', '4751050304', 'Đêm nhạc acoustic sinh viên', '2026-04-22 18:13:00'
    UNION ALL SELECT 'DK-2026-164', '4951050502', 'Đêm nhạc acoustic sinh viên', '2026-04-14 16:22:00'
    UNION ALL SELECT 'DK-2026-165', '4751050302', 'Đêm nhạc acoustic sinh viên', '2026-04-15 09:46:00'
    UNION ALL SELECT 'DK-2026-166', '4651050201', 'Đêm nhạc acoustic sinh viên', '2026-04-12 16:01:00'
    UNION ALL SELECT 'DK-2026-167', '4651050203', 'Đêm nhạc acoustic sinh viên', '2026-04-18 15:46:00'
    UNION ALL SELECT 'DK-2026-168', '4551050102', 'Đêm nhạc acoustic sinh viên', '2026-04-22 15:47:00'
    UNION ALL SELECT 'DK-2026-169', '4651050204', 'Đêm nhạc acoustic sinh viên', '2026-04-19 11:49:00'
    UNION ALL SELECT 'DK-2026-170', '4551050104', 'Đêm nhạc acoustic sinh viên', '2026-04-08 10:29:00'
    UNION ALL SELECT 'DK-2026-171', '4851050403', 'Đêm nhạc acoustic sinh viên', '2026-04-14 14:58:00'
    UNION ALL SELECT 'DK-2026-172', '4751050301', 'Đêm nhạc acoustic sinh viên', '2026-04-12 10:25:00'
    UNION ALL SELECT 'DK-2026-173', '4551050103', 'Đêm nhạc acoustic sinh viên', '2026-04-09 12:21:00'
    UNION ALL SELECT 'DK-2026-174', '4851050402', 'Đêm nhạc acoustic sinh viên', '2026-04-13 15:45:00'
    UNION ALL SELECT 'DK-2026-175', '4551050101', 'Đêm nhạc acoustic sinh viên', '2026-04-07 18:00:00'
    UNION ALL SELECT 'DK-2026-176', '4851050404', 'Đêm nhạc acoustic sinh viên', '2026-04-23 18:24:00'
    UNION ALL SELECT 'DK-2026-177', '4951050503', 'Đêm nhạc acoustic sinh viên', '2026-04-12 08:36:00'
    UNION ALL SELECT 'DK-2026-178', '4851050401', 'Đêm nhạc acoustic sinh viên', '2026-04-15 12:42:00'
    UNION ALL SELECT 'DK-2026-179', '4651050202', 'Đêm nhạc acoustic sinh viên', '2026-04-23 15:58:00'
    UNION ALL SELECT 'DK-2026-180', '4951050501', 'Đêm nhạc acoustic sinh viên', '2026-04-17 17:03:00'
    UNION ALL SELECT 'DK-2026-181', '4951050504', 'Đêm nhạc acoustic sinh viên', '2026-04-10 14:37:00'
    UNION ALL SELECT 'DK-2026-182', '4751050303', 'Đêm nhạc acoustic sinh viên', '2026-04-18 15:16:00'
    UNION ALL SELECT 'DK-2026-183', '4851050403', 'Giải chạy sinh viên khỏe', '2026-04-17 00:47:00'
    UNION ALL SELECT 'DK-2026-184', '4551050104', 'Giải chạy sinh viên khỏe', '2026-04-22 04:29:00'
    UNION ALL SELECT 'DK-2026-185', '4951050504', 'Giải chạy sinh viên khỏe', '2026-04-28 05:32:00'
    UNION ALL SELECT 'DK-2026-186', '4551050102', 'Giải chạy sinh viên khỏe', '2026-04-29 22:10:00'
    UNION ALL SELECT 'DK-2026-187', '4851050404', 'Giải chạy sinh viên khỏe', '2026-05-01 23:49:00'
    UNION ALL SELECT 'DK-2026-188', '4551050103', 'Giải chạy sinh viên khỏe', '2026-04-18 21:05:00'
    UNION ALL SELECT 'DK-2026-189', '4751050304', 'Giải chạy sinh viên khỏe', '2026-05-02 02:04:00'
    UNION ALL SELECT 'DK-2026-190', '4651050202', 'Giải chạy sinh viên khỏe', '2026-04-18 05:27:00'
    UNION ALL SELECT 'DK-2026-191', '4751050301', 'Giải chạy sinh viên khỏe', '2026-05-01 03:04:00'
    UNION ALL SELECT 'DK-2026-192', '4651050201', 'Giải chạy sinh viên khỏe', '2026-05-01 01:32:00'
    UNION ALL SELECT 'DK-2026-193', '4751050302', 'Giải chạy sinh viên khỏe', '2026-05-03 01:06:00'
    UNION ALL SELECT 'DK-2026-194', '4851050402', 'Ngày hội hiến máu tình nguyện', '2026-05-03 22:24:00'
    UNION ALL SELECT 'DK-2026-195', '4551050102', 'Ngày hội hiến máu tình nguyện', '2026-05-10 23:42:00'
    UNION ALL SELECT 'DK-2026-196', '4651050204', 'Ngày hội hiến máu tình nguyện', '2026-05-12 21:58:00'
    UNION ALL SELECT 'DK-2026-197', '4751050303', 'Ngày hội hiến máu tình nguyện', '2026-05-03 06:26:00'
    UNION ALL SELECT 'DK-2026-198', '4851050404', 'Ngày hội hiến máu tình nguyện', '2026-05-14 06:51:00'
    UNION ALL SELECT 'DK-2026-199', '4551050104', 'Ngày hội hiến máu tình nguyện', '2026-05-02 03:21:00'
    UNION ALL SELECT 'DK-2026-200', '4951050503', 'Ngày hội hiến máu tình nguyện', '2026-05-05 03:29:00'
    UNION ALL SELECT 'DK-2026-201', '4751050304', 'Ngày hội hiến máu tình nguyện', '2026-05-03 22:12:00'
    UNION ALL SELECT 'DK-2026-202', '4551050101', 'Ngày hội hiến máu tình nguyện', '2026-05-14 00:50:00'
    UNION ALL SELECT 'DK-2026-203', '4851050401', 'Ngày hội hiến máu tình nguyện', '2026-05-17 23:53:00'
    UNION ALL SELECT 'DK-2026-204', '4851050403', 'Ngày hội hiến máu tình nguyện', '2026-05-15 06:16:00'
    UNION ALL SELECT 'DK-2026-205', '4651050202', 'Ngày hội hiến máu tình nguyện', '2026-05-07 23:39:00'
    UNION ALL SELECT 'DK-2026-206', '4951050504', 'Ngày hội hiến máu tình nguyện', '2026-05-16 01:13:00'
    UNION ALL SELECT 'DK-2026-207', '4551050104', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-31 05:38:00'
    UNION ALL SELECT 'DK-2026-208', '4651050204', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-27 04:32:00'
    UNION ALL SELECT 'DK-2026-209', '4851050404', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-20 05:02:00'
    UNION ALL SELECT 'DK-2026-210', '4551050102', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-21 04:55:00'
    UNION ALL SELECT 'DK-2026-211', '4651050201', 'Chiến dịch đổi rác lấy cây xanh', '2026-06-02 23:33:00'
    UNION ALL SELECT 'DK-2026-212', '4951050501', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-31 23:29:00'
    UNION ALL SELECT 'DK-2026-213', '4551050103', 'Chiến dịch đổi rác lấy cây xanh', '2026-06-01 23:30:00'
    UNION ALL SELECT 'DK-2026-214', '4951050504', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-23 05:57:00'
    UNION ALL SELECT 'DK-2026-215', '4851050401', 'Chiến dịch đổi rác lấy cây xanh', '2026-05-21 04:33:00'
    UNION ALL SELECT 'DK-2026-216', '4951050502', 'Chiến dịch đổi rác lấy cây xanh', '2026-06-01 02:15:00'
    UNION ALL SELECT 'DK-2026-217', '4951050504', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-28 06:23:00'
    UNION ALL SELECT 'DK-2026-218', '4851050401', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-31 04:36:00'
    UNION ALL SELECT 'DK-2026-219', '4551050101', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-30 13:12:00'
    UNION ALL SELECT 'DK-2026-220', '4751050302', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-30 07:13:00'
    UNION ALL SELECT 'DK-2026-221', '4851050404', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-30 09:10:00'
    UNION ALL SELECT 'DK-2026-222', '4651050204', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-26 13:37:00'
    UNION ALL SELECT 'DK-2026-223', '4751050301', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', '2026-05-28 06:58:00'
    UNION ALL SELECT 'DK-2026-224', '4851050404', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', '2026-07-18 03:11:00'
    UNION ALL SELECT 'DK-2026-225', '4751050301', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', '2026-07-15 05:33:00'
    UNION ALL SELECT 'DK-2026-226', '4551050104', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', '2026-07-12 03:13:00'
    UNION ALL SELECT 'DK-2026-227', '4751050304', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', '2026-07-03 23:21:00'
    UNION ALL SELECT 'DK-2026-228', '4551050103', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', '2026-07-14 04:40:00'
    UNION ALL SELECT 'DK-2026-229', '4551050104', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-20 11:41:00'
    UNION ALL SELECT 'DK-2026-230', '4951050504', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-20 10:17:00'
    UNION ALL SELECT 'DK-2026-231', '4751050301', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-10 13:30:00'
    UNION ALL SELECT 'DK-2026-232', '4651050201', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-13 10:41:00'
    UNION ALL SELECT 'DK-2026-233', '4551050102', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-19 14:01:00'
    UNION ALL SELECT 'DK-2026-234', '4651050202', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-21 10:12:00'
    UNION ALL SELECT 'DK-2026-235', '4751050304', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-10 13:04:00'
    UNION ALL SELECT 'DK-2026-236', '4651050204', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-17 11:01:00'
    UNION ALL SELECT 'DK-2026-237', '4951050503', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-23 14:40:00'
    UNION ALL SELECT 'DK-2026-238', '4751050302', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-17 14:20:00'
    UNION ALL SELECT 'DK-2026-239', '4951050502', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-13 13:44:00'
    UNION ALL SELECT 'DK-2026-240', '4551050101', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-08 06:07:00'
    UNION ALL SELECT 'DK-2026-241', '4551050103', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-10 09:26:00'
    UNION ALL SELECT 'DK-2026-242', '4851050402', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-16 14:38:00'
    UNION ALL SELECT 'DK-2026-243', '4751050303', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-08 07:16:00'
    UNION ALL SELECT 'DK-2026-244', '4951050501', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-10 14:20:00'
    UNION ALL SELECT 'DK-2026-245', '4851050401', 'Ngày hội văn hóa các câu lạc bộ', '2026-08-13 09:48:00'
    UNION ALL SELECT 'DK-2026-246', '4551050101', 'Chào đón tân sinh viên', '2026-08-26 07:17:00'
    UNION ALL SELECT 'DK-2026-247', '4651050202', 'Chào đón tân sinh viên', '2026-08-25 05:24:00'
    UNION ALL SELECT 'DK-2026-248', '4551050102', 'Chào đón tân sinh viên', '2026-08-26 00:43:00'
    UNION ALL SELECT 'DK-2026-249', '4551050104', 'Chào đón tân sinh viên', '2026-08-19 23:12:00'
    UNION ALL SELECT 'DK-2026-250', '4651050204', 'Chào đón tân sinh viên', '2026-08-31 23:52:00'
    UNION ALL SELECT 'DK-2026-251', '4651050201', 'Chào đón tân sinh viên', '2026-08-26 03:35:00'
    UNION ALL SELECT 'DK-2026-252', '4851050402', 'Chào đón tân sinh viên', '2026-09-03 05:35:00'
    UNION ALL SELECT 'DK-2026-253', '4951050504', 'Chào đón tân sinh viên', '2026-08-31 22:37:00'
    UNION ALL SELECT 'DK-2026-254', '4851050404', 'Chào đón tân sinh viên', '2026-08-21 23:16:00'
    UNION ALL SELECT 'DK-2026-255', '4751050301', 'Chào đón tân sinh viên', '2026-09-03 00:00:00'
    UNION ALL SELECT 'DK-2026-256', '4551050103', 'Chào đón tân sinh viên', '2026-09-01 07:04:00'
    UNION ALL SELECT 'DK-2026-257', '4751050303', 'Chào đón tân sinh viên', '2026-09-03 07:20:00'
    UNION ALL SELECT 'DK-2026-258', '4851050403', 'Chào đón tân sinh viên', '2026-08-24 05:59:00'
    UNION ALL SELECT 'DK-2026-259', '4651050203', 'Chào đón tân sinh viên', '2026-09-03 00:57:00'
    UNION ALL SELECT 'DK-2026-260', '4951050502', 'Chào đón tân sinh viên', '2026-09-02 22:54:00'
    UNION ALL SELECT 'DK-2026-261', '4751050302', 'Chào đón tân sinh viên', '2026-08-20 07:48:00'
    UNION ALL SELECT 'DK-2026-262', '4951050501', 'Chào đón tân sinh viên', '2026-08-30 00:48:00'
    UNION ALL SELECT 'DK-2026-263', '4751050304', 'Chào đón tân sinh viên', '2026-08-27 07:37:00'
    UNION ALL SELECT 'DK-2026-264', '4851050401', 'Chào đón tân sinh viên', '2026-08-20 07:48:00'
    UNION ALL SELECT 'DK-2026-265', '4951050503', 'Chào đón tân sinh viên', '2026-09-02 03:27:00'
    UNION ALL SELECT 'DK-2026-266', '4751050301', 'Workshop thiết kế giao diện người dùng', '2026-09-09 09:21:00'
    UNION ALL SELECT 'DK-2026-267', '4551050104', 'Workshop thiết kế giao diện người dùng', '2026-09-09 12:43:00'
    UNION ALL SELECT 'DK-2026-268', '4651050204', 'Workshop thiết kế giao diện người dùng', '2026-09-04 11:05:00'
    UNION ALL SELECT 'DK-2026-269', '4851050402', 'Workshop thiết kế giao diện người dùng', '2026-09-08 05:16:00'
    UNION ALL SELECT 'DK-2026-270', '4551050102', 'Workshop thiết kế giao diện người dùng', '2026-08-30 12:40:00'
    UNION ALL SELECT 'DK-2026-271', '4551050103', 'Workshop thiết kế giao diện người dùng', '2026-09-02 13:06:00'
    UNION ALL SELECT 'DK-2026-272', '4851050403', 'Workshop thiết kế giao diện người dùng', '2026-09-12 11:56:00'
    UNION ALL SELECT 'DK-2026-273', '4851050404', 'Workshop thiết kế giao diện người dùng', '2026-08-28 03:48:00'
    UNION ALL SELECT 'DK-2026-274', '4751050304', 'Workshop thiết kế giao diện người dùng', '2026-08-30 13:11:00'
    UNION ALL SELECT 'DK-2026-275', '4651050201', 'Workshop thiết kế giao diện người dùng', '2026-09-10 08:23:00'
    UNION ALL SELECT 'DK-2026-276', '4951050502', 'Seminar phương pháp nghiên cứu khoa học', '2026-09-19 12:38:00'
    UNION ALL SELECT 'DK-2026-277', '4551050102', 'Seminar phương pháp nghiên cứu khoa học', '2026-09-19 13:37:00'
    UNION ALL SELECT 'DK-2026-278', '4551050101', 'Seminar phương pháp nghiên cứu khoa học', '2026-09-21 12:43:00'
    UNION ALL SELECT 'DK-2026-279', '4751050304', 'Seminar phương pháp nghiên cứu khoa học', '2026-09-20 04:19:00'
    UNION ALL SELECT 'DK-2026-280', '4951050501', 'Seminar phương pháp nghiên cứu khoa học', '2026-09-16 12:09:00'
    UNION ALL SELECT 'DK-2026-281', '4551050102', 'Giải cầu lông sinh viên', '2026-09-16 02:44:00'
    UNION ALL SELECT 'DK-2026-282', '4751050302', 'Giải cầu lông sinh viên', '2026-09-17 00:35:00'
    UNION ALL SELECT 'DK-2026-283', '4551050103', 'Giải cầu lông sinh viên', '2026-09-30 02:07:00'
    UNION ALL SELECT 'DK-2026-284', '4851050403', 'Giải cầu lông sinh viên', '2026-09-17 05:46:00'
    UNION ALL SELECT 'DK-2026-285', '4551050101', 'Giải cầu lông sinh viên', '2026-09-24 00:14:00'
    UNION ALL SELECT 'DK-2026-286', '4951050504', 'Giải cầu lông sinh viên', '2026-09-30 01:39:00'
    UNION ALL SELECT 'DK-2026-287', '4851050404', 'Giải cầu lông sinh viên', '2026-10-01 02:24:00'
    UNION ALL SELECT 'DK-2026-288', '4951050501', 'Giải cầu lông sinh viên', '2026-09-19 01:31:00'
    UNION ALL SELECT 'DK-2026-289', '4551050104', 'Giải cầu lông sinh viên', '2026-09-30 21:34:00'
    UNION ALL SELECT 'DK-2026-290', '4851050401', 'Giải cầu lông sinh viên', '2026-09-30 01:33:00'
    UNION ALL SELECT 'DK-2026-291', '4651050204', 'Giải cầu lông sinh viên', '2026-09-23 03:46:00'
    UNION ALL SELECT 'DK-2026-292', '4651050201', 'Giải cầu lông sinh viên', '2026-09-24 22:31:00'
    UNION ALL SELECT 'DK-2026-293', '4751050304', 'Giải cầu lông sinh viên', '2026-09-26 00:26:00'
    UNION ALL SELECT 'DK-2026-294', '4551050102', 'Hội thảo du lịch xanh Bình Định', '2026-09-24 03:33:00'
    UNION ALL SELECT 'DK-2026-295', '4651050201', 'Hội thảo du lịch xanh Bình Định', '2026-09-26 03:47:00'
    UNION ALL SELECT 'DK-2026-296', '4551050104', 'Hội thảo du lịch xanh Bình Định', '2026-10-03 04:53:00'
    UNION ALL SELECT 'DK-2026-297', '4751050304', 'Hội thảo du lịch xanh Bình Định', '2026-09-25 00:03:00'
    UNION ALL SELECT 'DK-2026-298', '4851050402', 'Hội thảo du lịch xanh Bình Định', '2026-09-24 00:22:00'
    UNION ALL SELECT 'DK-2026-299', '4851050401', 'Hội thảo du lịch xanh Bình Định', '2026-10-03 06:42:00'
    UNION ALL SELECT 'DK-2026-300', '4751050301', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-12 17:29:00'
    UNION ALL SELECT 'DK-2026-301', '4551050103', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-08 15:39:00'
    UNION ALL SELECT 'DK-2026-302', '4851050404', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-05 12:29:00'
    UNION ALL SELECT 'DK-2026-303', '4851050401', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-01 14:30:00'
    UNION ALL SELECT 'DK-2026-304', '4651050201', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-14 10:16:00'
    UNION ALL SELECT 'DK-2026-305', '4551050101', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-05 14:42:00'
    UNION ALL SELECT 'DK-2026-306', '4851050403', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-07 15:33:00'
    UNION ALL SELECT 'DK-2026-307', '4751050303', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-16 11:03:00'
    UNION ALL SELECT 'DK-2026-308', '4551050102', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-09 13:00:00'
    UNION ALL SELECT 'DK-2026-309', '4651050204', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-15 16:42:00'
    UNION ALL SELECT 'DK-2026-310', '4951050502', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-06 08:12:00'
    UNION ALL SELECT 'DK-2026-311', '4651050202', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-08 11:58:00'
    UNION ALL SELECT 'DK-2026-312', '4951050504', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-04 12:07:00'
    UNION ALL SELECT 'DK-2026-313', '4951050503', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-08 12:13:00'
    UNION ALL SELECT 'DK-2026-314', '4751050304', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-16 17:31:00'
    UNION ALL SELECT 'DK-2026-315', '4951050501', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-09 09:40:00'
    UNION ALL SELECT 'DK-2026-316', '4551050104', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-14 13:26:00'
    UNION ALL SELECT 'DK-2026-317', '4751050302', 'Chương trình chào mừng ngày Phụ nữ Việt Nam', '2026-10-14 17:53:00'
    UNION ALL SELECT 'DK-2026-318', '4651050204', 'Workshop kỹ năng thuyết trình', '2026-10-26 23:09:00'
    UNION ALL SELECT 'DK-2026-319', '4551050101', 'Workshop kỹ năng thuyết trình', '2026-10-16 04:44:00'
    UNION ALL SELECT 'DK-2026-320', '4851050403', 'Workshop kỹ năng thuyết trình', '2026-10-29 02:35:00'
    UNION ALL SELECT 'DK-2026-321', '4751050302', 'Workshop kỹ năng thuyết trình', '2026-10-27 04:37:00'
    UNION ALL SELECT 'DK-2026-322', '4951050504', 'Workshop kỹ năng thuyết trình', '2026-10-14 02:59:00'
    UNION ALL SELECT 'DK-2026-323', '4651050201', 'Workshop kỹ năng thuyết trình', '2026-10-15 22:16:00'
    UNION ALL SELECT 'DK-2026-324', '4751050304', 'Workshop kỹ năng thuyết trình', '2026-10-20 05:34:00'
    UNION ALL SELECT 'DK-2026-325', '4751050301', 'Workshop kỹ năng thuyết trình', '2026-10-16 22:26:00'
    UNION ALL SELECT 'DK-2026-326', '4951050502', 'Workshop kỹ năng thuyết trình', '2026-10-26 03:18:00'
    UNION ALL SELECT 'DK-2026-327', '4551050103', 'Workshop kỹ năng thuyết trình', '2026-10-23 04:56:00'
    UNION ALL SELECT 'DK-2026-328', '4551050104', 'Workshop kỹ năng thuyết trình', '2026-10-14 22:02:00'
    UNION ALL SELECT 'DK-2026-329', '4651050203', 'Workshop kỹ năng thuyết trình', '2026-10-27 03:46:00'
    UNION ALL SELECT 'DK-2026-330', '4551050102', 'Workshop kỹ năng thuyết trình', '2026-10-29 00:43:00'
    UNION ALL SELECT 'DK-2026-331', '4851050404', 'Workshop kỹ năng thuyết trình', '2026-10-15 00:32:00'
    UNION ALL SELECT 'DK-2026-332', '4851050401', 'Workshop kỹ năng thuyết trình', '2026-10-17 04:17:00'
    UNION ALL SELECT 'DK-2026-333', '4851050404', 'Ngày hội sách và văn hóa đọc', '2026-11-03 22:55:00'
    UNION ALL SELECT 'DK-2026-334', '4751050301', 'Ngày hội sách và văn hóa đọc', '2026-10-23 05:07:00'
    UNION ALL SELECT 'DK-2026-335', '4551050102', 'Ngày hội sách và văn hóa đọc', '2026-11-01 22:57:00'
    UNION ALL SELECT 'DK-2026-336', '4551050101', 'Ngày hội sách và văn hóa đọc', '2026-10-31 02:31:00'
    UNION ALL SELECT 'DK-2026-337', '4651050201', 'Ngày hội sách và văn hóa đọc', '2026-10-27 07:40:00'
    UNION ALL SELECT 'DK-2026-338', '4851050403', 'Ngày hội sách và văn hóa đọc', '2026-10-21 07:30:00'
    UNION ALL SELECT 'DK-2026-339', '4751050304', 'Ngày hội sách và văn hóa đọc', '2026-10-22 00:28:00'
    UNION ALL SELECT 'DK-2026-340', '4951050503', 'Ngày hội sách và văn hóa đọc', '2026-10-27 03:38:00'
    UNION ALL SELECT 'DK-2026-341', '4651050202', 'Ngày hội sách và văn hóa đọc', '2026-10-21 22:55:00'
    UNION ALL SELECT 'DK-2026-342', '4551050103', 'Ngày hội sách và văn hóa đọc', '2026-11-06 06:05:00'
    UNION ALL SELECT 'DK-2026-343', '4751050302', 'Ngày hội sách và văn hóa đọc', '2026-10-24 22:03:00'
    UNION ALL SELECT 'DK-2026-344', '4951050502', 'Ngày hội sách và văn hóa đọc', '2026-10-31 22:47:00'
    UNION ALL SELECT 'DK-2026-345', '4851050402', 'Ngày hội sách và văn hóa đọc', '2026-10-21 04:52:00'
    UNION ALL SELECT 'DK-2026-346', '4651050204', 'Ngày hội sách và văn hóa đọc', '2026-10-23 06:30:00'
    UNION ALL SELECT 'DK-2026-347', '4651050204', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-16 17:09:00'
    UNION ALL SELECT 'DK-2026-348', '4951050503', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-11 15:35:00'
    UNION ALL SELECT 'DK-2026-349', '4551050103', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-09 16:55:00'
    UNION ALL SELECT 'DK-2026-350', '4551050102', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-08 15:35:00'
    UNION ALL SELECT 'DK-2026-351', '4751050301', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-10 09:45:00'
    UNION ALL SELECT 'DK-2026-352', '4851050401', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-09 08:02:00'
    UNION ALL SELECT 'DK-2026-353', '4951050501', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-19 15:30:00'
    UNION ALL SELECT 'DK-2026-354', '4851050403', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-18 17:15:00'
    UNION ALL SELECT 'DK-2026-355', '4651050202', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-09 15:26:00'
    UNION ALL SELECT 'DK-2026-356', '4851050404', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-08 12:13:00'
    UNION ALL SELECT 'DK-2026-357', '4651050201', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-11 11:59:00'
    UNION ALL SELECT 'DK-2026-358', '4651050203', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-10 12:55:00'
    UNION ALL SELECT 'DK-2026-359', '4751050303', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-04 14:57:00'
    UNION ALL SELECT 'DK-2026-360', '4951050502', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-20 17:32:00'
    UNION ALL SELECT 'DK-2026-361', '4751050302', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-18 13:08:00'
    UNION ALL SELECT 'DK-2026-362', '4951050504', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-08 12:05:00'
    UNION ALL SELECT 'DK-2026-363', '4751050304', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-09 12:32:00'
    UNION ALL SELECT 'DK-2026-364', '4551050104', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-15 15:47:00'
    UNION ALL SELECT 'DK-2026-365', '4551050101', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-12 09:26:00'
    UNION ALL SELECT 'DK-2026-366', '4851050402', 'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam', '2026-11-04 14:57:00'
    UNION ALL SELECT 'DK-2026-367', '4951050502', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-12-05 11:17:00'
    UNION ALL SELECT 'DK-2026-368', '4551050101', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-29 14:26:00'
    UNION ALL SELECT 'DK-2026-369', '4851050403', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-24 10:22:00'
    UNION ALL SELECT 'DK-2026-370', '4851050402', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-12-04 18:46:00'
    UNION ALL SELECT 'DK-2026-371', '4551050102', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-29 13:57:00'
    UNION ALL SELECT 'DK-2026-372', '4551050103', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-30 12:36:00'
    UNION ALL SELECT 'DK-2026-373', '4651050203', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-30 12:28:00'
    UNION ALL SELECT 'DK-2026-374', '4951050504', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-29 09:11:00'
    UNION ALL SELECT 'DK-2026-375', '4751050303', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-30 13:15:00'
    UNION ALL SELECT 'DK-2026-376', '4851050404', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-12-01 17:48:00'
    UNION ALL SELECT 'DK-2026-377', '4651050201', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-28 08:36:00'
    UNION ALL SELECT 'DK-2026-378', '4651050204', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-26 16:01:00'
    UNION ALL SELECT 'DK-2026-379', '4851050401', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-25 15:54:00'
    UNION ALL SELECT 'DK-2026-380', '4751050304', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-29 16:47:00'
    UNION ALL SELECT 'DK-2026-381', '4751050302', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-25 16:33:00'
    UNION ALL SELECT 'DK-2026-382', '4751050301', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-19 15:44:00'
    UNION ALL SELECT 'DK-2026-383', '4551050104', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-11-21 18:07:00'
    UNION ALL SELECT 'DK-2026-384', '4651050202', 'Ngày hội việc làm và kết nối doanh nghiệp', '2026-12-04 11:49:00'
    UNION ALL SELECT 'DK-2026-385', '4751050303', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-20 12:22:00'
    UNION ALL SELECT 'DK-2026-386', '4851050404', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-30 13:35:00'
    UNION ALL SELECT 'DK-2026-387', '4651050202', 'Tập huấn an toàn thông tin cho sinh viên', '2026-12-04 13:23:00'
    UNION ALL SELECT 'DK-2026-388', '4551050102', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-30 11:24:00'
    UNION ALL SELECT 'DK-2026-389', '4551050101', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-26 19:21:00'
    UNION ALL SELECT 'DK-2026-390', '4951050501', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-26 12:42:00'
    UNION ALL SELECT 'DK-2026-391', '4851050403', 'Tập huấn an toàn thông tin cho sinh viên', '2026-12-01 08:19:00'
    UNION ALL SELECT 'DK-2026-392', '4751050304', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-30 11:41:00'
    UNION ALL SELECT 'DK-2026-393', '4551050103', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-28 13:10:00'
    UNION ALL SELECT 'DK-2026-394', '4751050302', 'Tập huấn an toàn thông tin cho sinh viên', '2026-12-01 10:11:00'
    UNION ALL SELECT 'DK-2026-395', '4751050301', 'Tập huấn an toàn thông tin cho sinh viên', '2026-12-05 17:38:00'
    UNION ALL SELECT 'DK-2026-396', '4651050204', 'Tập huấn an toàn thông tin cho sinh viên', '2026-11-30 12:33:00'
    UNION ALL SELECT 'DK-2026-397', '4551050104', 'Giải bóng chuyền sinh viên mở rộng', '2026-12-02 09:07:00'
    UNION ALL SELECT 'DK-2026-398', '4751050302', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-25 15:16:00'
    UNION ALL SELECT 'DK-2026-399', '4551050101', 'Giải bóng chuyền sinh viên mở rộng', '2026-12-03 09:39:00'
    UNION ALL SELECT 'DK-2026-400', '4951050504', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-25 18:02:00'
    UNION ALL SELECT 'DK-2026-401', '4651050204', 'Giải bóng chuyền sinh viên mở rộng', '2026-12-04 16:42:00'
    UNION ALL SELECT 'DK-2026-402', '4551050102', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-24 17:10:00'
    UNION ALL SELECT 'DK-2026-403', '4651050201', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-28 10:21:00'
    UNION ALL SELECT 'DK-2026-404', '4951050503', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-21 18:12:00'
    UNION ALL SELECT 'DK-2026-405', '4851050404', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-21 15:28:00'
    UNION ALL SELECT 'DK-2026-406', '4651050202', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-21 17:42:00'
    UNION ALL SELECT 'DK-2026-407', '4651050203', 'Giải bóng chuyền sinh viên mở rộng', '2026-12-01 19:58:00'
    UNION ALL SELECT 'DK-2026-408', '4751050304', 'Giải bóng chuyền sinh viên mở rộng', '2026-11-22 10:29:00'
    UNION ALL SELECT 'DK-2026-409', '4751050301', 'Giải bóng chuyền sinh viên mở rộng', '2026-12-01 11:30:00'
    UNION ALL SELECT 'DK-2026-410', '4951050502', 'Giải bóng chuyền sinh viên mở rộng', '2026-12-04 11:54:00'
    UNION ALL SELECT 'DK-2026-411', '4551050102', 'Workshop phân tích dữ liệu với Python', '2026-12-03 17:20:00'
    UNION ALL SELECT 'DK-2026-412', '4751050301', 'Workshop phân tích dữ liệu với Python', '2026-11-22 18:51:00'
    UNION ALL SELECT 'DK-2026-413', '4951050504', 'Workshop phân tích dữ liệu với Python', '2026-11-21 09:11:00'
    UNION ALL SELECT 'DK-2026-414', '4851050404', 'Workshop phân tích dữ liệu với Python', '2026-12-03 19:29:00'
    UNION ALL SELECT 'DK-2026-415', '4751050303', 'Workshop phân tích dữ liệu với Python', '2026-11-30 12:34:00'
    UNION ALL SELECT 'DK-2026-416', '4651050202', 'Workshop phân tích dữ liệu với Python', '2026-11-30 08:52:00'
    UNION ALL SELECT 'DK-2026-417', '4651050201', 'Workshop phân tích dữ liệu với Python', '2026-12-02 09:25:00'
    UNION ALL SELECT 'DK-2026-418', '4951050501', 'Workshop phân tích dữ liệu với Python', '2026-11-26 08:36:00'
    UNION ALL SELECT 'DK-2026-419', '4551050104', 'Workshop phân tích dữ liệu với Python', '2026-12-03 14:11:00'
    UNION ALL SELECT 'DK-2026-420', '4551050103', 'Workshop phân tích dữ liệu với Python', '2026-11-27 12:54:00'
    UNION ALL SELECT 'DK-2026-421', '4651050204', 'Workshop phân tích dữ liệu với Python', '2026-11-23 17:26:00'
    UNION ALL SELECT 'DK-2026-422', '4751050302', 'Workshop phân tích dữ liệu với Python', '2026-11-19 17:24:00'
    UNION ALL SELECT 'DK-2026-423', '4851050403', 'Workshop phân tích dữ liệu với Python', '2026-11-16 15:50:00'
    UNION ALL SELECT 'DK-2026-424', '4851050402', 'Workshop phân tích dữ liệu với Python', '2026-12-03 16:40:00'
    UNION ALL SELECT 'DK-2026-425', '4551050101', 'Workshop phân tích dữ liệu với Python', '2026-12-03 11:08:00'
    UNION ALL SELECT 'DK-2026-426', '4951050502', 'Workshop phân tích dữ liệu với Python', '2026-11-25 10:12:00'
    UNION ALL SELECT 'DK-2026-427', '4751050301', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-12-01 19:27:00'
    UNION ALL SELECT 'DK-2026-428', '4951050504', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-12-04 11:46:00'
    UNION ALL SELECT 'DK-2026-429', '4851050403', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-11-17 15:01:00'
    UNION ALL SELECT 'DK-2026-430', '4651050201', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-12-05 19:56:00'
    UNION ALL SELECT 'DK-2026-431', '4551050104', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-12-02 10:19:00'
    UNION ALL SELECT 'DK-2026-432', '4851050401', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-12-01 19:11:00'
    UNION ALL SELECT 'DK-2026-433', '4551050101', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', '2026-11-18 19:38:00'
    UNION ALL SELECT 'DK-2026-434', '4951050503', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-11-17 19:25:00'
    UNION ALL SELECT 'DK-2026-435', '4651050203', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-12-04 19:12:00'
    UNION ALL SELECT 'DK-2026-436', '4951050504', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-11-26 12:22:00'
    UNION ALL SELECT 'DK-2026-437', '4751050301', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-11-30 12:53:00'
    UNION ALL SELECT 'DK-2026-438', '4851050402', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-12-01 14:07:00'
    UNION ALL SELECT 'DK-2026-439', '4651050201', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-11-25 15:37:00'
    UNION ALL SELECT 'DK-2026-440', '4751050302', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-12-02 18:10:00'
    UNION ALL SELECT 'DK-2026-441', '4551050101', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-11-28 20:00:00'
    UNION ALL SELECT 'DK-2026-442', '4651050204', 'Cuộc thi ý tưởng sáng tạo sinh viên', '2026-11-25 19:20:00'
    UNION ALL SELECT 'DK-2026-443', '4951050504', 'Chương trình Xuân tình nguyện', '2026-11-24 09:58:00'
    UNION ALL SELECT 'DK-2026-444', '4651050202', 'Chương trình Xuân tình nguyện', '2026-11-25 16:58:00'
    UNION ALL SELECT 'DK-2026-445', '4551050104', 'Chương trình Xuân tình nguyện', '2026-12-02 16:39:00'
    UNION ALL SELECT 'DK-2026-446', '4651050204', 'Chương trình Xuân tình nguyện', '2026-11-19 14:58:00'
    UNION ALL SELECT 'DK-2026-447', '4551050103', 'Chương trình Xuân tình nguyện', '2026-12-03 10:43:00'
    UNION ALL SELECT 'DK-2026-448', '4751050301', 'Chương trình Xuân tình nguyện', '2026-12-03 08:47:00'
    UNION ALL SELECT 'DK-2026-449', '4651050201', 'Chương trình Xuân tình nguyện', '2026-11-28 15:16:00'
    UNION ALL SELECT 'DK-2026-450', '4651050203', 'Chương trình Xuân tình nguyện', '2026-11-25 08:58:00'
    UNION ALL SELECT 'DK-2026-451', '4751050302', 'Chương trình Xuân tình nguyện', '2026-12-03 11:19:00'
    UNION ALL SELECT 'DK-2026-452', '4551050102', 'Chương trình Xuân tình nguyện', '2026-12-01 13:20:00'
    UNION ALL SELECT 'DK-2026-453', '4951050502', 'Chương trình Xuân tình nguyện', '2026-11-30 16:42:00'
    UNION ALL SELECT 'DK-2026-454', '4751050302', 'Giao lưu tiếng Anh và văn hóa quốc tế', '2026-11-29 11:13:00'
    UNION ALL SELECT 'DK-2026-455', '4551050102', 'Giao lưu tiếng Anh và văn hóa quốc tế', '2026-12-03 12:39:00'
    UNION ALL SELECT 'DK-2026-456', '4651050204', 'Giao lưu tiếng Anh và văn hóa quốc tế', '2026-11-25 16:11:00'
    UNION ALL SELECT 'DK-2026-457', '4651050202', 'Giao lưu tiếng Anh và văn hóa quốc tế', '2026-11-22 08:58:00'
) AS r
JOIN students s ON s.student_code = r.student_code
JOIN events e ON e.name = r.event_name
WHERE NOT EXISTS (
    SELECT 1 FROM event_registrations existing
    WHERE existing.student_id = s.id AND existing.event_id = e.id
);

-- 3. Diem danh: co mat, di tre, vang.
INSERT IGNORE INTO attendance_records
    (registration_id, status, method, checked_in_at, marked_by)
SELECT reg.id, a.status, 'ONSITE', a.checked_in_at, organizer.id
FROM (
    SELECT 'DK-2026-101' AS registration_code, 'PRESENT' AS status, '2026-02-14 08:02:00' AS checked_in_at
    UNION ALL SELECT 'DK-2026-102', 'LATE', '2026-02-14 08:35:00'
    UNION ALL SELECT 'DK-2026-103', 'LATE', '2026-02-14 08:29:00'
    UNION ALL SELECT 'DK-2026-104', 'PRESENT', '2026-02-14 07:55:00'
    UNION ALL SELECT 'DK-2026-105', 'PRESENT', '2026-02-14 07:44:00'
    UNION ALL SELECT 'DK-2026-106', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-107', 'PRESENT', '2026-02-14 07:55:00'
    UNION ALL SELECT 'DK-2026-108', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-109', 'PRESENT', '2026-02-14 08:08:00'
    UNION ALL SELECT 'DK-2026-110', 'PRESENT', '2026-02-14 07:47:00'
    UNION ALL SELECT 'DK-2026-111', 'PRESENT', '2026-02-14 08:07:00'
    UNION ALL SELECT 'DK-2026-112', 'PRESENT', '2026-02-14 08:08:00'
    UNION ALL SELECT 'DK-2026-113', 'PRESENT', '2026-02-14 07:43:00'
    UNION ALL SELECT 'DK-2026-114', 'PRESENT', '2026-02-14 08:00:00'
    UNION ALL SELECT 'DK-2026-115', 'PRESENT', '2026-03-08 06:30:00'
    UNION ALL SELECT 'DK-2026-116', 'PRESENT', '2026-03-08 06:39:00'
    UNION ALL SELECT 'DK-2026-117', 'PRESENT', '2026-03-08 06:15:00'
    UNION ALL SELECT 'DK-2026-118', 'PRESENT', '2026-03-08 06:11:00'
    UNION ALL SELECT 'DK-2026-119', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-120', 'LATE', '2026-03-08 07:06:00'
    UNION ALL SELECT 'DK-2026-121', 'PRESENT', '2026-03-08 06:27:00'
    UNION ALL SELECT 'DK-2026-122', 'PRESENT', '2026-03-08 06:39:00'
    UNION ALL SELECT 'DK-2026-123', 'PRESENT', '2026-03-08 06:36:00'
    UNION ALL SELECT 'DK-2026-124', 'PRESENT', '2026-03-21 07:26:00'
    UNION ALL SELECT 'DK-2026-125', 'LATE', '2026-03-21 07:57:00'
    UNION ALL SELECT 'DK-2026-126', 'PRESENT', '2026-03-21 07:29:00'
    UNION ALL SELECT 'DK-2026-127', 'PRESENT', '2026-03-21 07:30:00'
    UNION ALL SELECT 'DK-2026-128', 'PRESENT', '2026-03-21 07:30:00'
    UNION ALL SELECT 'DK-2026-129', 'PRESENT', '2026-03-21 07:19:00'
    UNION ALL SELECT 'DK-2026-130', 'PRESENT', '2026-03-21 07:10:00'
    UNION ALL SELECT 'DK-2026-131', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-132', 'PRESENT', '2026-03-21 07:23:00'
    UNION ALL SELECT 'DK-2026-133', 'PRESENT', '2026-03-21 07:28:00'
    UNION ALL SELECT 'DK-2026-134', 'PRESENT', '2026-03-21 07:14:00'
    UNION ALL SELECT 'DK-2026-135', 'PRESENT', '2026-03-21 07:21:00'
    UNION ALL SELECT 'DK-2026-136', 'PRESENT', '2026-03-21 07:23:00'
    UNION ALL SELECT 'DK-2026-137', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-138', 'PRESENT', '2026-03-21 07:22:00'
    UNION ALL SELECT 'DK-2026-139', 'PRESENT', '2026-03-21 07:22:00'
    UNION ALL SELECT 'DK-2026-140', 'PRESENT', '2026-03-21 07:17:00'
    UNION ALL SELECT 'DK-2026-141', 'PRESENT', '2026-03-28 13:51:00'
    UNION ALL SELECT 'DK-2026-142', 'PRESENT', '2026-03-28 13:49:00'
    UNION ALL SELECT 'DK-2026-143', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-144', 'PRESENT', '2026-03-28 13:46:00'
    UNION ALL SELECT 'DK-2026-145', 'PRESENT', '2026-03-28 13:57:00'
    UNION ALL SELECT 'DK-2026-146', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-147', 'PRESENT', '2026-04-12 13:20:00'
    UNION ALL SELECT 'DK-2026-148', 'PRESENT', '2026-04-12 13:10:00'
    UNION ALL SELECT 'DK-2026-149', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-150', 'LATE', '2026-04-12 13:47:00'
    UNION ALL SELECT 'DK-2026-151', 'PRESENT', '2026-04-12 13:34:00'
    UNION ALL SELECT 'DK-2026-152', 'PRESENT', '2026-04-12 13:17:00'
    UNION ALL SELECT 'DK-2026-153', 'PRESENT', '2026-04-12 13:30:00'
    UNION ALL SELECT 'DK-2026-154', 'PRESENT', '2026-04-12 13:13:00'
    UNION ALL SELECT 'DK-2026-155', 'PRESENT', '2026-04-12 13:31:00'
    UNION ALL SELECT 'DK-2026-156', 'PRESENT', '2026-04-12 13:37:00'
    UNION ALL SELECT 'DK-2026-157', 'PRESENT', '2026-04-12 13:40:00'
    UNION ALL SELECT 'DK-2026-158', 'LATE', '2026-04-12 13:54:00'
    UNION ALL SELECT 'DK-2026-159', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-160', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-161', 'PRESENT', '2026-04-12 13:20:00'
    UNION ALL SELECT 'DK-2026-162', 'PRESENT', '2026-04-12 13:10:00'
    UNION ALL SELECT 'DK-2026-163', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-164', 'PRESENT', '2026-04-25 18:32:00'
    UNION ALL SELECT 'DK-2026-165', 'PRESENT', '2026-04-25 18:31:00'
    UNION ALL SELECT 'DK-2026-166', 'PRESENT', '2026-04-25 18:29:00'
    UNION ALL SELECT 'DK-2026-167', 'PRESENT', '2026-04-25 18:32:00'
    UNION ALL SELECT 'DK-2026-168', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-169', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-170', 'PRESENT', '2026-04-25 18:15:00'
    UNION ALL SELECT 'DK-2026-171', 'PRESENT', '2026-04-25 18:13:00'
    UNION ALL SELECT 'DK-2026-172', 'LATE', '2026-04-25 18:51:00'
    UNION ALL SELECT 'DK-2026-173', 'LATE', '2026-04-25 18:52:00'
    UNION ALL SELECT 'DK-2026-174', 'PRESENT', '2026-04-25 18:30:00'
    UNION ALL SELECT 'DK-2026-175', 'LATE', '2026-04-25 18:59:00'
    UNION ALL SELECT 'DK-2026-176', 'PRESENT', '2026-04-25 18:16:00'
    UNION ALL SELECT 'DK-2026-177', 'PRESENT', '2026-04-25 18:38:00'
    UNION ALL SELECT 'DK-2026-178', 'PRESENT', '2026-04-25 18:40:00'
    UNION ALL SELECT 'DK-2026-179', 'LATE', '2026-04-25 18:59:00'
    UNION ALL SELECT 'DK-2026-180', 'PRESENT', '2026-04-25 18:10:00'
    UNION ALL SELECT 'DK-2026-181', 'LATE', '2026-04-25 19:03:00'
    UNION ALL SELECT 'DK-2026-182', 'PRESENT', '2026-04-25 18:14:00'
    UNION ALL SELECT 'DK-2026-183', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-184', 'PRESENT', '2026-05-05 05:40:00'
    UNION ALL SELECT 'DK-2026-185', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-186', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-187', 'PRESENT', '2026-05-05 05:51:00'
    UNION ALL SELECT 'DK-2026-188', 'PRESENT', '2026-05-05 05:26:00'
    UNION ALL SELECT 'DK-2026-189', 'PRESENT', '2026-05-05 05:42:00'
    UNION ALL SELECT 'DK-2026-190', 'LATE', '2026-05-05 06:12:00'
    UNION ALL SELECT 'DK-2026-191', 'PRESENT', '2026-05-05 05:32:00'
    UNION ALL SELECT 'DK-2026-192', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-193', 'PRESENT', '2026-05-05 05:42:00'
    UNION ALL SELECT 'DK-2026-194', 'PRESENT', '2026-05-20 07:16:00'
    UNION ALL SELECT 'DK-2026-195', 'PRESENT', '2026-05-20 07:16:00'
    UNION ALL SELECT 'DK-2026-196', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-197', 'LATE', '2026-05-20 08:08:00'
    UNION ALL SELECT 'DK-2026-198', 'PRESENT', '2026-05-20 07:19:00'
    UNION ALL SELECT 'DK-2026-199', 'LATE', '2026-05-20 08:08:00'
    UNION ALL SELECT 'DK-2026-200', 'PRESENT', '2026-05-20 07:34:00'
    UNION ALL SELECT 'DK-2026-201', 'PRESENT', '2026-05-20 07:22:00'
    UNION ALL SELECT 'DK-2026-202', 'PRESENT', '2026-05-20 07:17:00'
    UNION ALL SELECT 'DK-2026-203', 'PRESENT', '2026-05-20 07:37:00'
    UNION ALL SELECT 'DK-2026-204', 'PRESENT', '2026-05-20 07:32:00'
    UNION ALL SELECT 'DK-2026-205', 'PRESENT', '2026-05-20 07:31:00'
    UNION ALL SELECT 'DK-2026-206', 'PRESENT', '2026-05-20 07:20:00'
    UNION ALL SELECT 'DK-2026-207', 'PRESENT', '2026-06-05 06:59:00'
    UNION ALL SELECT 'DK-2026-208', 'LATE', '2026-06-05 07:35:00'
    UNION ALL SELECT 'DK-2026-209', 'LATE', '2026-06-05 07:41:00'
    UNION ALL SELECT 'DK-2026-210', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-211', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-212', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-213', 'PRESENT', '2026-06-05 06:49:00'
    UNION ALL SELECT 'DK-2026-214', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-215', 'PRESENT', '2026-06-05 06:48:00'
    UNION ALL SELECT 'DK-2026-216', 'PRESENT', '2026-06-05 07:04:00'
    UNION ALL SELECT 'DK-2026-217', 'PRESENT', '2026-06-12 13:53:00'
    UNION ALL SELECT 'DK-2026-218', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-219', 'PRESENT', '2026-06-12 13:48:00'
    UNION ALL SELECT 'DK-2026-220', 'PRESENT', '2026-06-12 13:52:00'
    UNION ALL SELECT 'DK-2026-221', 'LATE', '2026-06-12 14:25:00'
    UNION ALL SELECT 'DK-2026-222', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-223', 'PRESENT', '2026-06-12 14:09:00'
    UNION ALL SELECT 'DK-2026-224', 'PRESENT', '2026-07-20 07:46:00'
    UNION ALL SELECT 'DK-2026-225', 'PRESENT', '2026-07-20 07:54:00'
    UNION ALL SELECT 'DK-2026-226', 'LATE', '2026-07-20 08:28:00'
    UNION ALL SELECT 'DK-2026-227', 'PRESENT', '2026-07-20 07:42:00'
    UNION ALL SELECT 'DK-2026-228', 'PRESENT', '2026-07-20 07:51:00'
    UNION ALL SELECT 'DK-2026-229', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-230', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-231', 'PRESENT', '2026-08-25 15:07:00'
    UNION ALL SELECT 'DK-2026-232', 'PRESENT', '2026-08-25 15:01:00'
    UNION ALL SELECT 'DK-2026-233', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-234', 'PRESENT', '2026-08-25 14:55:00'
    UNION ALL SELECT 'DK-2026-235', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-236', 'LATE', '2026-08-25 15:28:00'
    UNION ALL SELECT 'DK-2026-237', 'PRESENT', '2026-08-25 14:43:00'
    UNION ALL SELECT 'DK-2026-238', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-239', 'PRESENT', '2026-08-25 15:02:00'
    UNION ALL SELECT 'DK-2026-240', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-241', 'PRESENT', '2026-08-25 15:09:00'
    UNION ALL SELECT 'DK-2026-242', 'LATE', '2026-08-25 15:36:00'
    UNION ALL SELECT 'DK-2026-243', 'PRESENT', '2026-08-25 15:07:00'
    UNION ALL SELECT 'DK-2026-244', 'PRESENT', '2026-08-25 14:51:00'
    UNION ALL SELECT 'DK-2026-245', 'LATE', '2026-08-25 15:19:00'
    UNION ALL SELECT 'DK-2026-246', 'PRESENT', '2026-09-05 07:40:00'
    UNION ALL SELECT 'DK-2026-247', 'PRESENT', '2026-09-05 07:47:00'
    UNION ALL SELECT 'DK-2026-248', 'PRESENT', '2026-09-05 07:56:00'
    UNION ALL SELECT 'DK-2026-249', 'PRESENT', '2026-09-05 07:47:00'
    UNION ALL SELECT 'DK-2026-250', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-251', 'LATE', '2026-09-05 08:17:00'
    UNION ALL SELECT 'DK-2026-252', 'PRESENT', '2026-09-05 07:41:00'
    UNION ALL SELECT 'DK-2026-253', 'PRESENT', '2026-09-05 08:07:00'
    UNION ALL SELECT 'DK-2026-254', 'PRESENT', '2026-09-05 07:49:00'
    UNION ALL SELECT 'DK-2026-255', 'PRESENT', '2026-09-05 07:40:00'
    UNION ALL SELECT 'DK-2026-256', 'LATE', '2026-09-05 08:36:00'
    UNION ALL SELECT 'DK-2026-257', 'PRESENT', '2026-09-05 07:46:00'
    UNION ALL SELECT 'DK-2026-258', 'PRESENT', '2026-09-05 07:40:00'
    UNION ALL SELECT 'DK-2026-259', 'PRESENT', '2026-09-05 08:10:00'
    UNION ALL SELECT 'DK-2026-260', 'PRESENT', '2026-09-05 07:40:00'
    UNION ALL SELECT 'DK-2026-261', 'LATE', '2026-09-05 08:25:00'
    UNION ALL SELECT 'DK-2026-262', 'PRESENT', '2026-09-05 07:45:00'
    UNION ALL SELECT 'DK-2026-263', 'PRESENT', '2026-09-05 07:52:00'
    UNION ALL SELECT 'DK-2026-264', 'PRESENT', '2026-09-05 07:46:00'
    UNION ALL SELECT 'DK-2026-265', 'PRESENT', '2026-09-05 08:04:00'
    UNION ALL SELECT 'DK-2026-266', 'PRESENT', '2026-09-15 13:20:00'
    UNION ALL SELECT 'DK-2026-267', 'PRESENT', '2026-09-15 13:37:00'
    UNION ALL SELECT 'DK-2026-268', 'PRESENT', '2026-09-15 13:15:00'
    UNION ALL SELECT 'DK-2026-269', 'PRESENT', '2026-09-15 13:22:00'
    UNION ALL SELECT 'DK-2026-270', 'PRESENT', '2026-09-15 13:28:00'
    UNION ALL SELECT 'DK-2026-271', 'PRESENT', '2026-09-15 13:21:00'
    UNION ALL SELECT 'DK-2026-272', 'PRESENT', '2026-09-15 13:38:00'
    UNION ALL SELECT 'DK-2026-273', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-274', 'PRESENT', '2026-09-15 13:33:00'
    UNION ALL SELECT 'DK-2026-275', 'PRESENT', '2026-09-15 13:23:00'
    UNION ALL SELECT 'DK-2026-276', 'PRESENT', '2026-09-26 13:58:00'
    UNION ALL SELECT 'DK-2026-277', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-278', 'PRESENT', '2026-09-26 13:40:00'
    UNION ALL SELECT 'DK-2026-279', 'PRESENT', '2026-09-26 14:07:00'
    UNION ALL SELECT 'DK-2026-280', 'PRESENT', '2026-09-26 13:56:00'
    UNION ALL SELECT 'DK-2026-281', 'PRESENT', '2026-10-03 06:54:00'
    UNION ALL SELECT 'DK-2026-282', 'PRESENT', '2026-10-03 06:45:00'
    UNION ALL SELECT 'DK-2026-283', 'PRESENT', '2026-10-03 06:40:00'
    UNION ALL SELECT 'DK-2026-284', 'PRESENT', '2026-10-03 06:50:00'
    UNION ALL SELECT 'DK-2026-285', 'LATE', '2026-10-03 07:29:00'
    UNION ALL SELECT 'DK-2026-286', 'PRESENT', '2026-10-03 06:57:00'
    UNION ALL SELECT 'DK-2026-287', 'LATE', '2026-10-03 07:23:00'
    UNION ALL SELECT 'DK-2026-288', 'LATE', '2026-10-03 07:42:00'
    UNION ALL SELECT 'DK-2026-289', 'PRESENT', '2026-10-03 07:07:00'
    UNION ALL SELECT 'DK-2026-290', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-291', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-292', 'PRESENT', '2026-10-03 07:09:00'
    UNION ALL SELECT 'DK-2026-293', 'PRESENT', '2026-10-03 06:44:00'
    UNION ALL SELECT 'DK-2026-294', 'PRESENT', '2026-10-10 07:54:00'
    UNION ALL SELECT 'DK-2026-295', 'PRESENT', '2026-10-10 08:00:00'
    UNION ALL SELECT 'DK-2026-296', 'LATE', '2026-10-10 08:41:00'
    UNION ALL SELECT 'DK-2026-297', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-298', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-299', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-300', 'PRESENT', '2026-10-19 17:42:00'
    UNION ALL SELECT 'DK-2026-301', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-302', 'PRESENT', '2026-10-19 18:09:00'
    UNION ALL SELECT 'DK-2026-303', 'PRESENT', '2026-10-19 17:40:00'
    UNION ALL SELECT 'DK-2026-304', 'PRESENT', '2026-10-19 17:42:00'
    UNION ALL SELECT 'DK-2026-305', 'PRESENT', '2026-10-19 17:41:00'
    UNION ALL SELECT 'DK-2026-306', 'PRESENT', '2026-10-19 17:43:00'
    UNION ALL SELECT 'DK-2026-307', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-308', 'PRESENT', '2026-10-19 17:58:00'
    UNION ALL SELECT 'DK-2026-309', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-310', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-311', 'PRESENT', '2026-10-19 18:02:00'
    UNION ALL SELECT 'DK-2026-312', 'LATE', '2026-10-19 18:45:00'
    UNION ALL SELECT 'DK-2026-313', 'PRESENT', '2026-10-19 18:06:00'
    UNION ALL SELECT 'DK-2026-314', 'PRESENT', '2026-10-19 17:50:00'
    UNION ALL SELECT 'DK-2026-315', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-316', 'PRESENT', '2026-10-19 18:02:00'
    UNION ALL SELECT 'DK-2026-317', 'LATE', '2026-10-19 18:44:00'
    UNION ALL SELECT 'DK-2026-318', 'PRESENT', '2026-10-31 08:06:00'
    UNION ALL SELECT 'DK-2026-319', 'PRESENT', '2026-10-31 07:42:00'
    UNION ALL SELECT 'DK-2026-320', 'PRESENT', '2026-10-31 08:09:00'
    UNION ALL SELECT 'DK-2026-321', 'PRESENT', '2026-10-31 08:06:00'
    UNION ALL SELECT 'DK-2026-322', 'PRESENT', '2026-10-31 07:47:00'
    UNION ALL SELECT 'DK-2026-323', 'PRESENT', '2026-10-31 08:00:00'
    UNION ALL SELECT 'DK-2026-324', 'PRESENT', '2026-10-31 08:00:00'
    UNION ALL SELECT 'DK-2026-325', 'LATE', '2026-10-31 08:24:00'
    UNION ALL SELECT 'DK-2026-326', 'PRESENT', '2026-10-31 07:41:00'
    UNION ALL SELECT 'DK-2026-327', 'PRESENT', '2026-10-31 08:09:00'
    UNION ALL SELECT 'DK-2026-328', 'PRESENT', '2026-10-31 08:06:00'
    UNION ALL SELECT 'DK-2026-329', 'PRESENT', '2026-10-31 07:53:00'
    UNION ALL SELECT 'DK-2026-330', 'PRESENT', '2026-10-31 07:59:00'
    UNION ALL SELECT 'DK-2026-331', 'PRESENT', '2026-10-31 08:00:00'
    UNION ALL SELECT 'DK-2026-332', 'PRESENT', '2026-10-31 07:50:00'
    UNION ALL SELECT 'DK-2026-333', 'PRESENT', '2026-11-08 07:55:00'
    UNION ALL SELECT 'DK-2026-334', 'PRESENT', '2026-11-08 08:00:00'
    UNION ALL SELECT 'DK-2026-335', 'PRESENT', '2026-11-08 07:56:00'
    UNION ALL SELECT 'DK-2026-336', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-337', 'PRESENT', '2026-11-08 07:54:00'
    UNION ALL SELECT 'DK-2026-338', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-339', 'LATE', '2026-11-08 08:22:00'
    UNION ALL SELECT 'DK-2026-340', 'PRESENT', '2026-11-08 07:52:00'
    UNION ALL SELECT 'DK-2026-341', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-342', 'PRESENT', '2026-11-08 07:52:00'
    UNION ALL SELECT 'DK-2026-343', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-344', 'LATE', '2026-11-08 08:31:00'
    UNION ALL SELECT 'DK-2026-345', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-346', 'PRESENT', '2026-11-08 08:04:00'
    UNION ALL SELECT 'DK-2026-347', 'PRESENT', '2026-11-22 18:07:00'
    UNION ALL SELECT 'DK-2026-348', 'PRESENT', '2026-11-22 18:05:00'
    UNION ALL SELECT 'DK-2026-349', 'PRESENT', '2026-11-22 17:58:00'
    UNION ALL SELECT 'DK-2026-350', 'PRESENT', '2026-11-22 18:02:00'
    UNION ALL SELECT 'DK-2026-351', 'PRESENT', '2026-11-22 18:05:00'
    UNION ALL SELECT 'DK-2026-352', 'PRESENT', '2026-11-22 17:40:00'
    UNION ALL SELECT 'DK-2026-353', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-354', 'LATE', '2026-11-22 18:38:00'
    UNION ALL SELECT 'DK-2026-355', 'LATE', '2026-11-22 18:29:00'
    UNION ALL SELECT 'DK-2026-356', 'PRESENT', '2026-11-22 17:43:00'
    UNION ALL SELECT 'DK-2026-357', 'PRESENT', '2026-11-22 18:09:00'
    UNION ALL SELECT 'DK-2026-358', 'PRESENT', '2026-11-22 17:59:00'
    UNION ALL SELECT 'DK-2026-359', 'ABSENT', NULL
    UNION ALL SELECT 'DK-2026-360', 'PRESENT', '2026-11-22 17:44:00'
    UNION ALL SELECT 'DK-2026-361', 'PRESENT', '2026-11-22 17:44:00'
    UNION ALL SELECT 'DK-2026-362', 'PRESENT', '2026-11-22 18:05:00'
    UNION ALL SELECT 'DK-2026-363', 'PRESENT', '2026-11-22 17:54:00'
    UNION ALL SELECT 'DK-2026-364', 'PRESENT', '2026-11-22 17:51:00'
    UNION ALL SELECT 'DK-2026-365', 'LATE', '2026-11-22 18:26:00'
    UNION ALL SELECT 'DK-2026-366', 'LATE', '2026-11-22 18:23:00'
) AS a
JOIN event_registrations reg ON reg.registration_code = a.registration_code
CROSS JOIN users organizer
WHERE organizer.email = 'organizer@qnu.edu.vn';

-- 4. Danh gia su kien (1 den 5 sao).
INSERT IGNORE INTO event_reviews
    (registration_id, rating, good_points, comment, is_anonymous, status, submitted_at)
SELECT reg.id, v.rating, v.good_points, v.comment, v.is_anonymous, 'VISIBLE', v.submitted_at
FROM (
    SELECT 'DK-2026-114' AS registration_code, 4 AS rating, JSON_ARRAY('Tổ chức ổn định') AS good_points, 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.' AS comment, 0 AS is_anonymous, '2026-02-17 05:21:00' AS submitted_at
    UNION ALL SELECT 'DK-2026-110', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-02-14 18:23:00'
    UNION ALL SELECT 'DK-2026-113', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-02-15 01:58:00'
    UNION ALL SELECT 'DK-2026-111', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-02-15 22:58:00'
    UNION ALL SELECT 'DK-2026-105', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-02-16 20:23:00'
    UNION ALL SELECT 'DK-2026-112', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-02-18 00:47:00'
    UNION ALL SELECT 'DK-2026-104', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-02-15 01:42:00'
    UNION ALL SELECT 'DK-2026-103', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-02-15 07:58:00'
    UNION ALL SELECT 'DK-2026-107', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Khâu check-in còn lộn xộn, âm thanh khó nghe.', 0, '2026-02-14 13:58:00'
    UNION ALL SELECT 'DK-2026-102', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-02-17 20:20:00'
    UNION ALL SELECT 'DK-2026-115', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-03-08 22:54:00'
    UNION ALL SELECT 'DK-2026-118', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-03-09 10:46:00'
    UNION ALL SELECT 'DK-2026-121', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-03-10 00:59:00'
    UNION ALL SELECT 'DK-2026-116', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-03-11 01:58:00'
    UNION ALL SELECT 'DK-2026-122', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-03-10 00:22:00'
    UNION ALL SELECT 'DK-2026-117', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-03-09 17:30:00'
    UNION ALL SELECT 'DK-2026-123', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-03-11 22:51:00'
    UNION ALL SELECT 'DK-2026-120', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-03-09 11:31:00'
    UNION ALL SELECT 'DK-2026-138', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-03-22 22:51:00'
    UNION ALL SELECT 'DK-2026-130', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-03-23 05:33:00'
    UNION ALL SELECT 'DK-2026-135', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-03-24 21:45:00'
    UNION ALL SELECT 'DK-2026-127', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-03-25 04:02:00'
    UNION ALL SELECT 'DK-2026-126', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-03-23 17:15:00'
    UNION ALL SELECT 'DK-2026-140', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-03-24 13:23:00'
    UNION ALL SELECT 'DK-2026-133', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-03-23 12:52:00'
    UNION ALL SELECT 'DK-2026-124', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-03-24 12:21:00'
    UNION ALL SELECT 'DK-2026-129', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-03-24 15:49:00'
    UNION ALL SELECT 'DK-2026-139', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-03-23 17:39:00'
    UNION ALL SELECT 'DK-2026-128', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-03-23 11:22:00'
    UNION ALL SELECT 'DK-2026-142', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Khâu check-in còn lộn xộn, âm thanh khó nghe.', 0, '2026-03-30 18:46:00'
    UNION ALL SELECT 'DK-2026-144', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-03-29 09:52:00'
    UNION ALL SELECT 'DK-2026-141', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-03-29 10:05:00'
    UNION ALL SELECT 'DK-2026-162', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-14 00:28:00'
    UNION ALL SELECT 'DK-2026-151', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-04-14 13:51:00'
    UNION ALL SELECT 'DK-2026-155', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-15 07:46:00'
    UNION ALL SELECT 'DK-2026-156', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-04-14 02:32:00'
    UNION ALL SELECT 'DK-2026-152', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-04-12 21:00:00'
    UNION ALL SELECT 'DK-2026-153', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-04-15 05:42:00'
    UNION ALL SELECT 'DK-2026-147', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-04-16 15:55:00'
    UNION ALL SELECT 'DK-2026-157', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-13 01:22:00'
    UNION ALL SELECT 'DK-2026-148', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-04-16 15:16:00'
    UNION ALL SELECT 'DK-2026-154', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-04-16 10:04:00'
    UNION ALL SELECT 'DK-2026-161', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 1, '2026-04-15 08:09:00'
    UNION ALL SELECT 'DK-2026-150', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-15 13:08:00'
    UNION ALL SELECT 'DK-2026-158', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-04-16 06:51:00'
    UNION ALL SELECT 'DK-2026-174', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-04-26 03:05:00'
    UNION ALL SELECT 'DK-2026-175', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-04-28 18:59:00'
    UNION ALL SELECT 'DK-2026-177', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-04-28 00:51:00'
    UNION ALL SELECT 'DK-2026-171', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-28 09:39:00'
    UNION ALL SELECT 'DK-2026-172', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-04-26 18:57:00'
    UNION ALL SELECT 'DK-2026-164', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 1, '2026-04-26 12:25:00'
    UNION ALL SELECT 'DK-2026-173', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-04-27 07:01:00'
    UNION ALL SELECT 'DK-2026-182', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-26 08:48:00'
    UNION ALL SELECT 'DK-2026-176', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-04-29 20:54:00'
    UNION ALL SELECT 'DK-2026-170', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-04-26 18:19:00'
    UNION ALL SELECT 'DK-2026-178', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-04-27 16:45:00'
    UNION ALL SELECT 'DK-2026-166', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-04-27 06:25:00'
    UNION ALL SELECT 'DK-2026-167', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-04-28 04:02:00'
    UNION ALL SELECT 'DK-2026-165', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-04-26 22:28:00'
    UNION ALL SELECT 'DK-2026-180', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-04-29 02:30:00'
    UNION ALL SELECT 'DK-2026-189', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-05-07 14:17:00'
    UNION ALL SELECT 'DK-2026-193', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-05-06 08:29:00'
    UNION ALL SELECT 'DK-2026-184', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-05-05 20:47:00'
    UNION ALL SELECT 'DK-2026-187', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-05-08 05:49:00'
    UNION ALL SELECT 'DK-2026-190', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-05-09 03:09:00'
    UNION ALL SELECT 'DK-2026-188', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-05-06 09:31:00'
    UNION ALL SELECT 'DK-2026-197', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-05-23 05:13:00'
    UNION ALL SELECT 'DK-2026-195', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-05-24 11:32:00'
    UNION ALL SELECT 'DK-2026-198', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-05-22 09:05:00'
    UNION ALL SELECT 'DK-2026-201', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-05-21 18:14:00'
    UNION ALL SELECT 'DK-2026-206', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-05-23 06:48:00'
    UNION ALL SELECT 'DK-2026-199', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-05-23 05:52:00'
    UNION ALL SELECT 'DK-2026-202', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-05-22 15:03:00'
    UNION ALL SELECT 'DK-2026-203', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-05-23 08:57:00'
    UNION ALL SELECT 'DK-2026-204', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-05-21 21:05:00'
    UNION ALL SELECT 'DK-2026-194', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-05-20 16:36:00'
    UNION ALL SELECT 'DK-2026-205', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-05-23 04:09:00'
    UNION ALL SELECT 'DK-2026-213', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-06-07 19:24:00'
    UNION ALL SELECT 'DK-2026-207', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-06-06 18:17:00'
    UNION ALL SELECT 'DK-2026-208', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-06-06 12:03:00'
    UNION ALL SELECT 'DK-2026-216', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-06-08 12:09:00'
    UNION ALL SELECT 'DK-2026-215', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-06-07 01:56:00'
    UNION ALL SELECT 'DK-2026-220', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-06-16 01:34:00'
    UNION ALL SELECT 'DK-2026-217', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 1, '2026-06-13 01:18:00'
    UNION ALL SELECT 'DK-2026-221', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-06-14 00:07:00'
    UNION ALL SELECT 'DK-2026-223', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Khâu check-in còn lộn xộn, âm thanh khó nghe.', 0, '2026-06-13 08:50:00'
    UNION ALL SELECT 'DK-2026-219', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-06-16 17:46:00'
    UNION ALL SELECT 'DK-2026-227', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-07-23 12:07:00'
    UNION ALL SELECT 'DK-2026-224', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-07-24 05:14:00'
    UNION ALL SELECT 'DK-2026-228', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 1, '2026-07-21 06:10:00'
    UNION ALL SELECT 'DK-2026-225', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 1, '2026-07-21 21:43:00'
    UNION ALL SELECT 'DK-2026-226', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-07-23 16:41:00'
    UNION ALL SELECT 'DK-2026-237', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Nội dung chưa sát với phần giới thiệu ban đầu.', 0, '2026-08-26 19:19:00'
    UNION ALL SELECT 'DK-2026-232', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-08-28 03:52:00'
    UNION ALL SELECT 'DK-2026-236', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-08-26 22:05:00'
    UNION ALL SELECT 'DK-2026-241', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-08-27 00:38:00'
    UNION ALL SELECT 'DK-2026-244', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-08-27 06:49:00'
    UNION ALL SELECT 'DK-2026-239', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-08-29 18:56:00'
    UNION ALL SELECT 'DK-2026-242', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Nội dung chưa sát với phần giới thiệu ban đầu.', 0, '2026-08-28 19:05:00'
    UNION ALL SELECT 'DK-2026-234', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-08-27 07:11:00'
    UNION ALL SELECT 'DK-2026-231', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-08-27 01:46:00'
    UNION ALL SELECT 'DK-2026-261', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 1, '2026-09-06 14:31:00'
    UNION ALL SELECT 'DK-2026-248', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-09-08 03:43:00'
    UNION ALL SELECT 'DK-2026-260', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-09-07 18:07:00'
    UNION ALL SELECT 'DK-2026-262', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-09-06 06:52:00'
    UNION ALL SELECT 'DK-2026-247', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-09-08 17:06:00'
    UNION ALL SELECT 'DK-2026-252', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-09-05 15:42:00'
    UNION ALL SELECT 'DK-2026-263', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-09-07 05:16:00'
    UNION ALL SELECT 'DK-2026-264', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-09-05 20:27:00'
    UNION ALL SELECT 'DK-2026-256', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-09-07 07:06:00'
    UNION ALL SELECT 'DK-2026-249', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-09-08 07:09:00'
    UNION ALL SELECT 'DK-2026-246', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-09-08 15:29:00'
    UNION ALL SELECT 'DK-2026-265', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 1, '2026-09-09 09:05:00'
    UNION ALL SELECT 'DK-2026-269', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Khâu check-in còn lộn xộn, âm thanh khó nghe.', 0, '2026-09-16 15:38:00'
    UNION ALL SELECT 'DK-2026-274', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-09-19 11:07:00'
    UNION ALL SELECT 'DK-2026-270', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-09-16 20:46:00'
    UNION ALL SELECT 'DK-2026-267', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-09-17 08:19:00'
    UNION ALL SELECT 'DK-2026-275', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 1, '2026-09-17 11:32:00'
    UNION ALL SELECT 'DK-2026-272', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-09-17 16:37:00'
    UNION ALL SELECT 'DK-2026-268', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-09-16 00:57:00'
    UNION ALL SELECT 'DK-2026-266', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-09-18 08:34:00'
    UNION ALL SELECT 'DK-2026-271', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 1, '2026-09-16 04:11:00'
    UNION ALL SELECT 'DK-2026-278', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-09-27 09:27:00'
    UNION ALL SELECT 'DK-2026-276', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-09-27 16:43:00'
    UNION ALL SELECT 'DK-2026-280', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-09-30 08:14:00'
    UNION ALL SELECT 'DK-2026-287', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-10-06 01:10:00'
    UNION ALL SELECT 'DK-2026-293', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-10-06 20:40:00'
    UNION ALL SELECT 'DK-2026-281', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-10-05 22:36:00'
    UNION ALL SELECT 'DK-2026-288', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-10-07 13:39:00'
    UNION ALL SELECT 'DK-2026-283', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-10-03 18:01:00'
    UNION ALL SELECT 'DK-2026-284', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-10-06 22:50:00'
    UNION ALL SELECT 'DK-2026-285', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-10-03 20:01:00'
    UNION ALL SELECT 'DK-2026-286', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 1, '2026-10-04 15:54:00'
    UNION ALL SELECT 'DK-2026-296', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Khâu check-in còn lộn xộn, âm thanh khó nghe.', 0, '2026-10-10 21:34:00'
    UNION ALL SELECT 'DK-2026-295', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-10-10 17:51:00'
    UNION ALL SELECT 'DK-2026-294', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-10-10 22:08:00'
    UNION ALL SELECT 'DK-2026-305', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-10-20 03:24:00'
    UNION ALL SELECT 'DK-2026-317', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 1, '2026-10-23 10:23:00'
    UNION ALL SELECT 'DK-2026-316', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-10-21 11:07:00'
    UNION ALL SELECT 'DK-2026-308', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-10-20 08:20:00'
    UNION ALL SELECT 'DK-2026-302', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Nội dung ở mức khá, một số phần còn hơi dài.', 0, '2026-10-22 13:10:00'
    UNION ALL SELECT 'DK-2026-306', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-10-21 23:11:00'
    UNION ALL SELECT 'DK-2026-300', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-10-22 22:50:00'
    UNION ALL SELECT 'DK-2026-303', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-10-22 04:03:00'
    UNION ALL SELECT 'DK-2026-324', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-11-02 08:08:00'
    UNION ALL SELECT 'DK-2026-321', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-03 11:01:00'
    UNION ALL SELECT 'DK-2026-319', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-11-02 12:57:00'
    UNION ALL SELECT 'DK-2026-322', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-11-04 03:28:00'
    UNION ALL SELECT 'DK-2026-331', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-02 13:33:00'
    UNION ALL SELECT 'DK-2026-327', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-11-01 21:36:00'
    UNION ALL SELECT 'DK-2026-323', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-04 02:07:00'
    UNION ALL SELECT 'DK-2026-329', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-03 10:55:00'
    UNION ALL SELECT 'DK-2026-326', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-02 05:31:00'
    UNION ALL SELECT 'DK-2026-328', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-10-31 14:47:00'
    UNION ALL SELECT 'DK-2026-318', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-03 23:33:00'
    UNION ALL SELECT 'DK-2026-325', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-11-04 02:44:00'
    UNION ALL SELECT 'DK-2026-339', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-11-09 22:11:00'
    UNION ALL SELECT 'DK-2026-344', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-11-10 02:55:00'
    UNION ALL SELECT 'DK-2026-333', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-11-10 07:14:00'
    UNION ALL SELECT 'DK-2026-335', 2, JSON_ARRAY('Địa điểm thuận tiện'), 'Nội dung chưa sát với phần giới thiệu ban đầu.', 0, '2026-11-10 05:11:00'
    UNION ALL SELECT 'DK-2026-337', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 1, '2026-11-09 20:53:00'
    UNION ALL SELECT 'DK-2026-334', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-09 21:12:00'
    UNION ALL SELECT 'DK-2026-358', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 1, '2026-11-25 06:43:00'
    UNION ALL SELECT 'DK-2026-357', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 1, '2026-11-25 07:53:00'
    UNION ALL SELECT 'DK-2026-355', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-25 15:30:00'
    UNION ALL SELECT 'DK-2026-361', 3, JSON_ARRAY('Chủ đề phù hợp'), 'Chương trình bắt đầu trễ nên các phần sau bị gấp.', 0, '2026-11-23 04:50:00'
    UNION ALL SELECT 'DK-2026-351', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-11-26 14:21:00'
    UNION ALL SELECT 'DK-2026-362', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-11-26 11:00:00'
    UNION ALL SELECT 'DK-2026-364', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-11-24 17:45:00'
    UNION ALL SELECT 'DK-2026-363', 5, JSON_ARRAY('Nội dung bổ ích', 'Đáng tham gia'), 'Tôi học được nhiều điều và mong sẽ có thêm đợt tiếp theo.', 0, '2026-11-26 16:41:00'
    UNION ALL SELECT 'DK-2026-366', 5, JSON_ARRAY('Không khí tích cực', 'Hỗ trợ nhiệt tình'), 'Không khí sôi nổi, ban tổ chức hỗ trợ nhiệt tình.', 0, '2026-11-24 16:14:00'
    UNION ALL SELECT 'DK-2026-352', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-11-26 20:17:00'
    UNION ALL SELECT 'DK-2026-348', 5, JSON_ARRAY('Tổ chức chu đáo', 'Nội dung thiết thực'), 'Chương trình tổ chức rất tốt, nội dung vượt mong đợi của tôi.', 0, '2026-11-25 14:30:00'
    UNION ALL SELECT 'DK-2026-365', 4, JSON_ARRAY('Tổ chức ổn định'), 'Tổ chức ổn, nên có thêm thời gian hỏi đáp.', 0, '2026-11-24 23:40:00'
    UNION ALL SELECT 'DK-2026-354', 4, JSON_ARRAY('Nội dung bổ ích'), 'Hoạt động bổ ích, chỉ cần canh thời gian sát hơn một chút.', 0, '2026-11-23 14:56:00'
    UNION ALL SELECT 'DK-2026-349', 4, JSON_ARRAY('Giao lưu thú vị'), 'Nhìn chung hài lòng, phần giao lưu khá thú vị.', 0, '2026-11-24 15:40:00'
) AS v
JOIN event_registrations reg ON reg.registration_code = v.registration_code;

-- 5. Cap nhat bao cao diem danh da co, roi them bao cao con thieu.
UPDATE event_attendance_reports SET
    total_count = (SELECT COUNT(*) FROM attendance_records att
        JOIN event_registrations reg ON reg.id = att.registration_id
        WHERE reg.event_id = event_attendance_reports.event_id),
    present_count = (SELECT COUNT(*) FROM attendance_records att
        JOIN event_registrations reg ON reg.id = att.registration_id
        WHERE reg.event_id = event_attendance_reports.event_id AND att.status = 'PRESENT'),
    late_count = (SELECT COUNT(*) FROM attendance_records att
        JOIN event_registrations reg ON reg.id = att.registration_id
        WHERE reg.event_id = event_attendance_reports.event_id AND att.status = 'LATE'),
    absent_count = (SELECT COUNT(*) FROM attendance_records att
        JOIN event_registrations reg ON reg.id = att.registration_id
        WHERE reg.event_id = event_attendance_reports.event_id AND att.status = 'ABSENT')
WHERE event_id IN (SELECT id FROM events WHERE name IN (
    'Ngày hội tư vấn và định hướng nghề nghiệp',
    'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn',
    'Hội thảo kỹ năng viết CV và phỏng vấn',
    'Giải chạy sinh viên khỏe',
    'Ngày hội hiến máu tình nguyện',
    'Tọa đàm khởi nghiệp từ ý tưởng sinh viên',
    'Tập huấn kỹ năng sơ cấp cứu cơ bản',
    'Ngày hội văn hóa các câu lạc bộ',
    'Workshop thiết kế giao diện người dùng',
    'Hội thảo du lịch xanh Bình Định',
    'Ngày hội sách và văn hóa đọc',
    'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam',
    'Cuộc thi lập trình sinh viên QNU',
    'Talkshow quản lý tài chính cá nhân',
    'Đêm nhạc acoustic sinh viên',
    'Chiến dịch đổi rác lấy cây xanh',
    'Chào đón tân sinh viên',
    'Seminar phương pháp nghiên cứu khoa học',
    'Giải cầu lông sinh viên',
    'Chương trình chào mừng ngày Phụ nữ Việt Nam',
    'Workshop kỹ năng thuyết trình'
));

INSERT INTO event_attendance_reports
    (event_id, submitted_by, total_count, present_count, late_count, absent_count)
SELECT e.id, organizer.id, COUNT(att.id), SUM(CASE WHEN att.status = 'PRESENT' THEN 1 ELSE 0 END), SUM(CASE WHEN att.status = 'LATE' THEN 1 ELSE 0 END), SUM(CASE WHEN att.status = 'ABSENT' THEN 1 ELSE 0 END)
FROM events e
JOIN event_registrations reg ON reg.event_id = e.id
JOIN attendance_records att ON att.registration_id = reg.id
CROSS JOIN users organizer
WHERE organizer.email = 'organizer@qnu.edu.vn'
  AND e.name IN (
    'Ngày hội tư vấn và định hướng nghề nghiệp',
    'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn',
    'Hội thảo kỹ năng viết CV và phỏng vấn',
    'Giải chạy sinh viên khỏe',
    'Ngày hội hiến máu tình nguyện',
    'Tọa đàm khởi nghiệp từ ý tưởng sinh viên',
    'Tập huấn kỹ năng sơ cấp cứu cơ bản',
    'Ngày hội văn hóa các câu lạc bộ',
    'Workshop thiết kế giao diện người dùng',
    'Hội thảo du lịch xanh Bình Định',
    'Ngày hội sách và văn hóa đọc',
    'Giao lưu âm nhạc chào mừng ngày Nhà giáo Việt Nam',
    'Cuộc thi lập trình sinh viên QNU',
    'Talkshow quản lý tài chính cá nhân',
    'Đêm nhạc acoustic sinh viên',
    'Chiến dịch đổi rác lấy cây xanh',
    'Chào đón tân sinh viên',
    'Seminar phương pháp nghiên cứu khoa học',
    'Giải cầu lông sinh viên',
    'Chương trình chào mừng ngày Phụ nữ Việt Nam',
    'Workshop kỹ năng thuyết trình'
  )
  AND NOT EXISTS (SELECT 1 FROM event_attendance_reports x WHERE x.event_id = e.id)
GROUP BY e.id, organizer.id;

-- 6. Diem ren luyen cac hoc ky khac.
INSERT INTO training_scores
    (student_id, school_year, semester, score, rank_name, eligible)
SELECT s.id, x.school_year, x.semester, x.score, x.rank_name, x.score >= 65
FROM (
    SELECT '4551050101' AS student_code, '2024-2025' AS school_year, 'HK1' AS semester, 91.0 AS score, 'Xuất sắc' AS rank_name
    UNION ALL SELECT '4551050102', '2024-2025', 'HK1', 86.5, 'Tốt'
    UNION ALL SELECT '4551050103', '2024-2025', 'HK1', 75.0, 'Khá'
    UNION ALL SELECT '4551050104', '2024-2025', 'HK1', 79.5, 'Khá'
    UNION ALL SELECT '4651050201', '2024-2025', 'HK1', 82.0, 'Tốt'
    UNION ALL SELECT '4651050202', '2024-2025', 'HK1', 74.0, 'Khá'
    UNION ALL SELECT '4651050203', '2024-2025', 'HK1', 61.5, 'Trung bình'
    UNION ALL SELECT '4651050204', '2024-2025', 'HK1', 83.0, 'Tốt'
    UNION ALL SELECT '4751050301', '2024-2025', 'HK1', 77.5, 'Khá'
    UNION ALL SELECT '4751050302', '2024-2025', 'HK1', 82.0, 'Tốt'
    UNION ALL SELECT '4751050303', '2024-2025', 'HK1', 59.0, 'Trung bình'
    UNION ALL SELECT '4751050304', '2024-2025', 'HK1', 79.5, 'Khá'
    UNION ALL SELECT '4851050401', '2024-2025', 'HK1', 60.5, 'Trung bình'
    UNION ALL SELECT '4851050402', '2024-2025', 'HK1', 62.5, 'Trung bình'
    UNION ALL SELECT '4851050403', '2024-2025', 'HK1', 72.0, 'Khá'
    UNION ALL SELECT '4851050404', '2024-2025', 'HK1', 93.0, 'Xuất sắc'
    UNION ALL SELECT '4551050101', '2024-2025', 'HK2', 91.5, 'Xuất sắc'
    UNION ALL SELECT '4551050102', '2024-2025', 'HK2', 80.0, 'Tốt'
    UNION ALL SELECT '4551050103', '2024-2025', 'HK2', 76.5, 'Khá'
    UNION ALL SELECT '4551050104', '2024-2025', 'HK2', 75.5, 'Khá'
    UNION ALL SELECT '4651050201', '2024-2025', 'HK2', 81.0, 'Tốt'
    UNION ALL SELECT '4651050202', '2024-2025', 'HK2', 68.5, 'Khá'
    UNION ALL SELECT '4651050203', '2024-2025', 'HK2', 67.5, 'Khá'
    UNION ALL SELECT '4651050204', '2024-2025', 'HK2', 91.5, 'Xuất sắc'
    UNION ALL SELECT '4751050301', '2024-2025', 'HK2', 90.5, 'Xuất sắc'
    UNION ALL SELECT '4751050302', '2024-2025', 'HK2', 82.0, 'Tốt'
    UNION ALL SELECT '4751050303', '2024-2025', 'HK2', 65.0, 'Khá'
    UNION ALL SELECT '4751050304', '2024-2025', 'HK2', 87.5, 'Tốt'
    UNION ALL SELECT '4851050401', '2024-2025', 'HK2', 72.5, 'Khá'
    UNION ALL SELECT '4851050402', '2024-2025', 'HK2', 69.5, 'Khá'
    UNION ALL SELECT '4851050403', '2024-2025', 'HK2', 80.0, 'Tốt'
    UNION ALL SELECT '4851050404', '2024-2025', 'HK2', 88.5, 'Tốt'
    UNION ALL SELECT '4551050101', '2025-2026', 'HK2', 88.5, 'Tốt'
    UNION ALL SELECT '4551050102', '2025-2026', 'HK2', 92.5, 'Xuất sắc'
    UNION ALL SELECT '4551050103', '2025-2026', 'HK2', 85.5, 'Tốt'
    UNION ALL SELECT '4551050104', '2025-2026', 'HK2', 89.5, 'Tốt'
    UNION ALL SELECT '4651050201', '2025-2026', 'HK2', 91.0, 'Xuất sắc'
    UNION ALL SELECT '4651050202', '2025-2026', 'HK2', 75.5, 'Khá'
    UNION ALL SELECT '4651050203', '2025-2026', 'HK2', 59.5, 'Trung bình'
    UNION ALL SELECT '4651050204', '2025-2026', 'HK2', 93.0, 'Xuất sắc'
    UNION ALL SELECT '4751050301', '2025-2026', 'HK2', 82.0, 'Tốt'
    UNION ALL SELECT '4751050302', '2025-2026', 'HK2', 85.5, 'Tốt'
    UNION ALL SELECT '4751050303', '2025-2026', 'HK2', 79.0, 'Khá'
    UNION ALL SELECT '4751050304', '2025-2026', 'HK2', 74.0, 'Khá'
    UNION ALL SELECT '4851050401', '2025-2026', 'HK2', 81.0, 'Tốt'
    UNION ALL SELECT '4851050402', '2025-2026', 'HK2', 74.5, 'Khá'
    UNION ALL SELECT '4851050403', '2025-2026', 'HK2', 83.0, 'Tốt'
    UNION ALL SELECT '4851050404', '2025-2026', 'HK2', 92.0, 'Xuất sắc'
    UNION ALL SELECT '4951050501', '2025-2026', 'HK2', 63.0, 'Trung bình'
    UNION ALL SELECT '4951050502', '2025-2026', 'HK2', 86.5, 'Tốt'
    UNION ALL SELECT '4951050503', '2025-2026', 'HK2', 61.0, 'Trung bình'
    UNION ALL SELECT '4951050504', '2025-2026', 'HK2', 72.5, 'Khá'
) AS x
JOIN students s ON s.student_code = x.student_code
WHERE NOT EXISTS (
    SELECT 1 FROM training_scores existing
    WHERE existing.student_id = s.id
      AND existing.school_year = x.school_year
      AND existing.semester = x.semester
);

-- 7. Hoat dong ren luyen HK2 2025-2026.
INSERT INTO training_score_activities
    (training_score_id, event_id, activity_name, organizer, points, occurred_at)
SELECT score.id, e.id, a.activity_name, a.organizer, a.points, e.start_time
FROM (
    SELECT '4651050202' AS student_code, 'Ngày hội tư vấn và định hướng nghề nghiệp' AS event_name, 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp' AS activity_name, 'Phòng Công tác sinh viên' AS organizer, 4 AS points
    UNION ALL SELECT '4951050504', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 8
    UNION ALL SELECT '4851050403', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 4
    UNION ALL SELECT '4851050404', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 8
    UNION ALL SELECT '4751050302', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4751050301', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4551050104', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4851050402', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 4
    UNION ALL SELECT '4651050201', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4951050502', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 8
    UNION ALL SELECT '4751050303', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 8
    UNION ALL SELECT '4651050204', 'Ngày hội tư vấn và định hướng nghề nghiệp', 'Tham gia: Ngày hội tư vấn và định hướng nghề nghiệp', 'Phòng Công tác sinh viên', 6
    UNION ALL SELECT '4551050102', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4551050101', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4651050204', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4751050301', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4851050403', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4851050402', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4651050201', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 4
    UNION ALL SELECT '4951050503', 'Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Tham gia: Chủ nhật xanh - Làm sạch bãi biển Quy Nhơn', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4751050302', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 8
    UNION ALL SELECT '4551050101', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 6
    UNION ALL SELECT '4851050404', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 4
    UNION ALL SELECT '4751050304', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 5
    UNION ALL SELECT '4551050102', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 4
    UNION ALL SELECT '4851050401', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 5
    UNION ALL SELECT '4551050103', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 5
    UNION ALL SELECT '4951050503', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 8
    UNION ALL SELECT '4651050201', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 5
    UNION ALL SELECT '4551050104', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 5
    UNION ALL SELECT '4651050203', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 4
    UNION ALL SELECT '4951050504', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 4
    UNION ALL SELECT '4851050403', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 8
    UNION ALL SELECT '4651050204', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 5
    UNION ALL SELECT '4951050502', 'Cuộc thi lập trình sinh viên QNU', 'Tham gia: Cuộc thi lập trình sinh viên QNU', 'Khoa Công nghệ thông tin', 8
    UNION ALL SELECT '4651050204', 'Talkshow quản lý tài chính cá nhân', 'Tham gia: Talkshow quản lý tài chính cá nhân', 'Câu lạc bộ Khởi nghiệp', 5
    UNION ALL SELECT '4651050201', 'Talkshow quản lý tài chính cá nhân', 'Tham gia: Talkshow quản lý tài chính cá nhân', 'Câu lạc bộ Khởi nghiệp', 6
    UNION ALL SELECT '4951050501', 'Talkshow quản lý tài chính cá nhân', 'Tham gia: Talkshow quản lý tài chính cá nhân', 'Câu lạc bộ Khởi nghiệp', 8
    UNION ALL SELECT '4851050403', 'Talkshow quản lý tài chính cá nhân', 'Tham gia: Talkshow quản lý tài chính cá nhân', 'Câu lạc bộ Khởi nghiệp', 5
    UNION ALL SELECT '4851050403', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 4
    UNION ALL SELECT '4851050401', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 8
    UNION ALL SELECT '4651050204', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 5
    UNION ALL SELECT '4951050502', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 5
    UNION ALL SELECT '4951050504', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 8
    UNION ALL SELECT '4551050104', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 8
    UNION ALL SELECT '4851050404', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 6
    UNION ALL SELECT '4851050402', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 4
    UNION ALL SELECT '4751050302', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 8
    UNION ALL SELECT '4751050304', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 5
    UNION ALL SELECT '4751050301', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 4
    UNION ALL SELECT '4651050203', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 6
    UNION ALL SELECT '4551050103', 'Hội thảo kỹ năng viết CV và phỏng vấn', 'Tham gia: Hội thảo kỹ năng viết CV và phỏng vấn', 'Trung tâm Hỗ trợ sinh viên', 5
    UNION ALL SELECT '4951050502', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 6
    UNION ALL SELECT '4751050302', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 8
    UNION ALL SELECT '4651050201', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 4
    UNION ALL SELECT '4651050203', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 6
    UNION ALL SELECT '4551050104', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 5
    UNION ALL SELECT '4851050403', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 6
    UNION ALL SELECT '4751050301', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 4
    UNION ALL SELECT '4551050103', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 8
    UNION ALL SELECT '4851050402', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 6
    UNION ALL SELECT '4551050101', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 5
    UNION ALL SELECT '4851050404', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 5
    UNION ALL SELECT '4951050503', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 5
    UNION ALL SELECT '4851050401', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 8
    UNION ALL SELECT '4651050202', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 5
    UNION ALL SELECT '4951050501', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 5
    UNION ALL SELECT '4951050504', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 6
    UNION ALL SELECT '4751050303', 'Đêm nhạc acoustic sinh viên', 'Tham gia: Đêm nhạc acoustic sinh viên', 'Hội Sinh viên', 8
    UNION ALL SELECT '4551050104', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 5
    UNION ALL SELECT '4851050404', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 4
    UNION ALL SELECT '4551050103', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 6
    UNION ALL SELECT '4751050304', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 4
    UNION ALL SELECT '4651050202', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 6
    UNION ALL SELECT '4751050301', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 6
    UNION ALL SELECT '4751050302', 'Giải chạy sinh viên khỏe', 'Tham gia: Giải chạy sinh viên khỏe', 'Hội Sinh viên', 8
    UNION ALL SELECT '4851050402', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4551050102', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 6
    UNION ALL SELECT '4751050303', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4851050404', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4551050104', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4951050503', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 4
    UNION ALL SELECT '4751050304', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4551050101', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 4
    UNION ALL SELECT '4851050401', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 4
    UNION ALL SELECT '4851050403', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 4
    UNION ALL SELECT '4651050202', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4951050504', 'Ngày hội hiến máu tình nguyện', 'Tham gia: Ngày hội hiến máu tình nguyện', 'Đoàn Thanh niên', 6
    UNION ALL SELECT '4551050104', 'Chiến dịch đổi rác lấy cây xanh', 'Tham gia: Chiến dịch đổi rác lấy cây xanh', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4651050204', 'Chiến dịch đổi rác lấy cây xanh', 'Tham gia: Chiến dịch đổi rác lấy cây xanh', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4851050404', 'Chiến dịch đổi rác lấy cây xanh', 'Tham gia: Chiến dịch đổi rác lấy cây xanh', 'Đoàn Thanh niên', 8
    UNION ALL SELECT '4551050103', 'Chiến dịch đổi rác lấy cây xanh', 'Tham gia: Chiến dịch đổi rác lấy cây xanh', 'Đoàn Thanh niên', 6
    UNION ALL SELECT '4851050401', 'Chiến dịch đổi rác lấy cây xanh', 'Tham gia: Chiến dịch đổi rác lấy cây xanh', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4951050502', 'Chiến dịch đổi rác lấy cây xanh', 'Tham gia: Chiến dịch đổi rác lấy cây xanh', 'Đoàn Thanh niên', 5
    UNION ALL SELECT '4951050504', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham gia: Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Câu lạc bộ Khởi nghiệp', 5
    UNION ALL SELECT '4551050101', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham gia: Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Câu lạc bộ Khởi nghiệp', 6
    UNION ALL SELECT '4751050302', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham gia: Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Câu lạc bộ Khởi nghiệp', 8
    UNION ALL SELECT '4851050404', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham gia: Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Câu lạc bộ Khởi nghiệp', 4
    UNION ALL SELECT '4751050301', 'Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Tham gia: Tọa đàm khởi nghiệp từ ý tưởng sinh viên', 'Câu lạc bộ Khởi nghiệp', 5
    UNION ALL SELECT '4851050404', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Tham gia: Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4751050301', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Tham gia: Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4551050104', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Tham gia: Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4751050304', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Tham gia: Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Phòng Công tác sinh viên', 5
    UNION ALL SELECT '4551050103', 'Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Tham gia: Tập huấn kỹ năng sơ cấp cứu cơ bản', 'Phòng Công tác sinh viên', 6
    UNION ALL SELECT '4751050301', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 5
    UNION ALL SELECT '4651050201', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 8
    UNION ALL SELECT '4651050202', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 6
    UNION ALL SELECT '4651050204', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 6
    UNION ALL SELECT '4951050503', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 6
    UNION ALL SELECT '4951050502', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 4
    UNION ALL SELECT '4551050103', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 5
    UNION ALL SELECT '4851050402', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 5
    UNION ALL SELECT '4751050303', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 4
    UNION ALL SELECT '4951050501', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 4
    UNION ALL SELECT '4851050401', 'Ngày hội văn hóa các câu lạc bộ', 'Tham gia: Ngày hội văn hóa các câu lạc bộ', 'Hội Sinh viên', 5
) AS a
JOIN students s ON s.student_code = a.student_code
JOIN training_scores score
  ON score.student_id = s.id AND score.school_year = '2025-2026' AND score.semester = 'HK2'
JOIN events e ON e.name = a.event_name
WHERE NOT EXISTS (
    SELECT 1 FROM training_score_activities existing
    WHERE existing.training_score_id = score.id
      AND existing.activity_name = a.activity_name
);

-- 8. Thong bao cho su kien sap dien ra (mot phan chua doc).
INSERT INTO notifications
    (user_id, event_id, created_by, title, type, content, is_read, read_at, created_at)
SELECT u.id, e.id, admin.id, n.title, 'EVENT_UPDATE', n.content, n.is_read,
       CASE WHEN n.is_read = 1 THEN reg.registered_at ELSE NULL END, reg.registered_at
FROM (
    SELECT 'anh4951050502@st.qnu.edu.vn' AS email, 'Ngày hội việc làm và kết nối doanh nghiệp' AS event_name, 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp' AS title, 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.' AS content, 0 AS is_read
    UNION ALL SELECT 'minh4551050101@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'long4851050403@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'trang4851050402@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'hoang4551050103@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'khanh4651050203@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'phuc4751050303@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'chi4851050404@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'duy4851050401@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'yen4751050304@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'thao4551050104@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Ngày hội việc làm và kết nối doanh nghiệp', 'Nhắc lịch: Ngày hội việc làm và kết nối doanh nghiệp', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'phuc4751050303@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'chi4851050404@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'minh4551050101@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'kiet4951050501@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'long4851050403@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'yen4751050304@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'hoang4551050103@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Tập huấn an toàn thông tin cho sinh viên', 'Nhắc lịch: Tập huấn an toàn thông tin cho sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'thao4551050104@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'minh4551050101@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'quan4951050503@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'chi4851050404@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'khanh4651050203@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'yen4751050304@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'anh4951050502@st.qnu.edu.vn', 'Giải bóng chuyền sinh viên mở rộng', 'Nhắc lịch: Giải bóng chuyền sinh viên mở rộng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'chi4851050404@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'phuc4751050303@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'kiet4951050501@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'thao4551050104@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'hoang4551050103@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'long4851050403@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'trang4851050402@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'minh4551050101@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'anh4951050502@st.qnu.edu.vn', 'Workshop phân tích dữ liệu với Python', 'Nhắc lịch: Workshop phân tích dữ liệu với Python', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'long4851050403@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'thao4551050104@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'duy4851050401@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'minh4551050101@st.qnu.edu.vn', 'Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Nhắc lịch: Ngày hội tư vấn sức khỏe và dinh dưỡng', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'quan4951050503@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'khanh4651050203@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'trang4851050402@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'minh4551050101@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Cuộc thi ý tưởng sáng tạo sinh viên', 'Nhắc lịch: Cuộc thi ý tưởng sáng tạo sinh viên', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'ngoc4951050504@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'thao4551050104@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'hoang4551050103@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'nam4751050301@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'tuan4651050201@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'khanh4651050203@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'anh4951050502@st.qnu.edu.vn', 'Chương trình Xuân tình nguyện', 'Nhắc lịch: Chương trình Xuân tình nguyện', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'mai4751050302@st.qnu.edu.vn', 'Giao lưu tiếng Anh và văn hóa quốc tế', 'Nhắc lịch: Giao lưu tiếng Anh và văn hóa quốc tế', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'lan4551050102@st.qnu.edu.vn', 'Giao lưu tiếng Anh và văn hóa quốc tế', 'Nhắc lịch: Giao lưu tiếng Anh và văn hóa quốc tế', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
    UNION ALL SELECT 'linh4651050204@st.qnu.edu.vn', 'Giao lưu tiếng Anh và văn hóa quốc tế', 'Nhắc lịch: Giao lưu tiếng Anh và văn hóa quốc tế', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 0
    UNION ALL SELECT 'huong4651050202@st.qnu.edu.vn', 'Giao lưu tiếng Anh và văn hóa quốc tế', 'Nhắc lịch: Giao lưu tiếng Anh và văn hóa quốc tế', 'Bạn đã đăng ký thành công. Vui lòng theo dõi thời gian và địa điểm trước khi tham gia.', 1
) AS n
JOIN users u ON u.email = n.email
JOIN events e ON e.name = n.event_name
JOIN students s ON s.user_id = u.id
JOIN event_registrations reg ON reg.student_id = s.id AND reg.event_id = e.id
CROSS JOIN users admin
WHERE admin.email = 'admin@qnu.edu.vn'
  AND NOT EXISTS (
      SELECT 1 FROM notifications existing
      WHERE existing.user_id = u.id AND existing.event_id = e.id AND existing.title = n.title
  );

COMMIT;

SET SQL_SAFE_UPDATES = @old_safe_updates;
