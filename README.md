# SEMS - Student Event Management System

Hệ thống quản lý sự kiện và hoạt động sinh viên Trường Đại học Quy Nhơn, gồm 3 thành phần:
- **Frontend:** HTML/CSS/JS thuần chạy qua Node HTTP server (`frontend/server.js`, cổng `5501`)
- **Backend:** Java 17 + Spring Boot 3.3 (`backend/`, cổng `8080`)
- **Database:** MySQL 8.0 (`SEMS_MySQL_Create_Database.sql`, cổng `3306`)

---

## Chạy nhanh bằng Docker (không cần cài Java, Maven, Node hay MySQL)

### 1. Yêu cầu
- Đã cài **Docker Desktop** (Windows/macOS) hoặc **Docker Engine + Docker Compose** (Linux).
- Đảm bảo các cổng `5501`, `8080`, `3306` trên máy đang trống (hoặc đổi cổng trong file `.env`).

### 2. Khởi chạy hệ thống
Mở terminal tại thư mục gốc dự án (`SEMS-main`) và chạy:

```bash
docker compose up -d --build
```

Lần đầu chạy sẽ mất vài phút để tải image và build backend Spring Boot. Ở những lần sau chỉ cần:

```bash
docker compose up -d
```

Khi các container đã khởi động xong:
- **Trang chủ:** http://localhost:5501/pages/auth/home.html
- **Trang đăng nhập:** http://localhost:5501
- **Backend API:** http://localhost:8080/api/v1

> Database `sems_db` được tự động khởi tạo từ file `SEMS_MySQL_Create_Database.sql` ở lần chạy đầu tiên, và `DataSeeder` (`SEED_ENABLED=true`) sẽ tự tạo 3 tài khoản mẫu.

---

### 3. Tài khoản mẫu mặc định (khi `SEED_ENABLED=true`)
| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@qnu.edu.vn` | `Admin@123` |
| Organizer | `organizer@qnu.edu.vn` | `Organizer@123` |
| Student | `4751050247@student.qnu.edu.vn` | `Student@123` |

---

### 4. Tùy chỉnh cấu hình bằng `.env` (tùy chọn)
Mặc định Docker Compose chạy với `MAIL_ENABLED=false` để không cần cấu hình SMTP (mã OTP đăng ký/quên mật khẩu sẽ được in ra log của container backend).

Nếu muốn gửi email thật hoặc đổi mật khẩu DB/cổng chạy:
1. Sao chép `.env.example` thành `.env`:
   ```bash
   cp .env.example .env
   ```
2. Chỉnh sửa giá trị trong `.env` (ví dụ `DB_PASSWORD`, `MAIL_ENABLED=true`, `MAIL_USERNAME`, `MAIL_PASSWORD` là App Password của Gmail).
3. Khởi động lại container:
   ```bash
   docker compose up -d --build
   ```

*(Lưu ý: không commit file `.env` lên Git.)*

---

### 5. Các lệnh Docker thường dùng

- **Xem trạng thái các container:**
  ```bash
  docker compose ps
  ```
- **Xem log backend (lấy mã OTP khi `MAIL_ENABLED=false` hoặc kiểm tra lỗi):**
  ```bash
  docker compose logs -f backend
  ```
- **Dừng hệ thống (giữ nguyên dữ liệu DB và ảnh minh chứng đã upload):**
  ```bash
  docker compose down
  ```
- **Dừng hệ thống và xóa sạch dữ liệu volume để khởi tạo lại từ đầu:**
  ```bash
  docker compose down -v
  ```

---

### 6. Lưu ý nếu gặp lỗi khi chạy Docker
- **Xung đột cổng `3306` / `8080` / `5501`:** Nếu máy bạn đang chạy sẵn MySQL hoặc ứng dụng khác ở các cổng này, hãy tắt dịch vụ đó hoặc tạo file `.env` và đổi `MYSQL_PORT=3307`, `BACKEND_PORT`, `FRONTEND_PORT`.
- **Nạp thêm dữ liệu mẫu đầy đủ (tùy chọn):** Nếu bạn có file seed dữ liệu riêng (ví dụ `SEMS_MySQL_Seed_Data_Full.sql`), có thể nạp vào container MySQL đang chạy bằng lệnh:
  ```bash
  docker exec -i sems-mysql mysql -uroot -psems1234 sems_db < SEMS_MySQL_Seed_Data_Full.sql
  ```
  *(Thay `sems1234` bằng `DB_PASSWORD` trong `.env` nếu bạn đã đổi.)*

---

## Chạy thủ công không dùng Docker
Xem chi tiết hướng dẫn cài đặt JDK 17, Maven, MySQL và Node.js tại [backend/README.md](backend/README.md).
