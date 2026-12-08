# SEMS – Student Event Management System

Hệ thống quản lý sự kiện và hoạt động sinh viên Trường Đại học Quy Nhơn.

Dự án gồm 3 thành phần:

| Thành phần | Công nghệ | Cổng |
|---|---|---:|
| Frontend | HTML, CSS, JavaScript, Node.js | 5501 |
| Backend | Java 17, Spring Boot 3.3 | 8080 |
| Database | MySQL 8.0 | 3306 |

---

## 1. Chạy dự án bằng Docker (Khuyến nghị)

Đây là cách đơn giản nhất để chạy toàn bộ hệ thống mà không cần cài đặt riêng Java, Maven, Node.js hoặc MySQL.

### Yêu cầu

- Đã cài đặt và khởi động Docker Desktop (Windows/macOS) hoặc Docker Engine + Docker Compose (Linux).
- Các cổng `5501`, `8080`, `3306` chưa được ứng dụng khác sử dụng.

### Bước 1: Tải dự án

Clone repository về máy:

```bash
git clone <https://github.com/nguyenvanminh77qn-eng/SEMS.git>
```

Di chuyển vào thư mục dự án:

```bash
cd SEMS
```

### Bước 2: Khởi chạy hệ thống

Mở terminal tại thư mục gốc dự án và chạy:

```bash
docker compose up -d --build
```

Docker sẽ tự động:
1. Tải MySQL 8.0 và khởi tạo database.
2. Build và khởi chạy Backend Spring Boot.
3. Build và khởi chạy Frontend.

**Lưu ý:** Lần chạy đầu tiên có thể mất vài phút để tải các image và build ứng dụng.

### Bước 3: Truy cập hệ thống

Sau khi các container khởi động thành công, truy cập:

| Chức năng | Địa chỉ |
|---|---|
| Trang đăng nhập | http://localhost:5501 |
| Trang chủ | http://localhost:5501/pages/auth/home.html |
| Backend API | http://localhost:8080/api/v1 |

### Bước 4: Đăng nhập bằng tài khoản mẫu

Khi `SEED_ENABLED=true`, hệ thống tự tạo các tài khoản mẫu:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@qnu.edu.vn` | `Admin@123` |
| Organizer | `organizer@qnu.edu.vn` | `Student@123` |
| Student | `phuong4751050247@student.qnu.edu.vn` | `Student@123` |

---

## 2. Cấu hình hệ thống (Tùy chọn)

Mặc định, Docker Compose sử dụng cấu hình phát triển để người dùng có thể chạy dự án mà không cần thiết lập SMTP.

- `MAIL_ENABLED=false`: Không gửi email thật. Mã OTP được ghi vào log Backend nếu ứng dụng hỗ trợ cơ chế này.
- `DB_PASSWORD`: Mật khẩu MySQL mặc định được khai báo trong cấu hình Docker Compose.

Nếu muốn thay đổi mật khẩu database, cổng chạy hoặc cấu hình gửi email:

**Bước 1:** Sao chép file cấu hình mẫu:

```bash
cp .env.example .env
```

Trên Windows, có thể sao chép `.env.example` thành `.env` bằng File Explorer.

**Bước 2:** Mở file `.env` và chỉnh sửa các giá trị cần thiết, ví dụ:

```env
DB_PASSWORD=your_database_password

MYSQL_PORT=3306
BACKEND_PORT=8080
FRONTEND_PORT=5501

MAIL_ENABLED=true
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_gmail_app_password
```

**Bước 3:** Khởi động lại hệ thống:

```bash
docker compose up -d --build
```

Không đưa file `.env` chứa thông tin bí mật lên GitHub.

---

## 3. Các lệnh Docker thường dùng

Chạy các lệnh sau tại thư mục gốc dự án.

| Mục đích | Lệnh |
|---|---|
| Xem trạng thái container | `docker compose ps` |
| Xem log toàn bộ hệ thống | `docker compose logs -f` |
| Xem log Backend | `docker compose logs -f backend` |
| Khởi động hệ thống | `docker compose start` |
| Dừng hệ thống | `docker compose stop` |
| Dừng và xóa container | `docker compose down` |
| Build lại và chạy hệ thống | `docker compose up -d --build` |

**Lưu ý về dữ liệu:**

- `docker compose down`: Xóa container nhưng giữ lại dữ liệu database và ảnh minh chứng đã upload trong các volume.
- `docker compose down -v`: Xóa cả volume, đồng nghĩa với việc xóa dữ liệu database và ảnh đã upload. Chỉ sử dụng khi muốn khởi tạo lại hoàn toàn.

---

## 4. Xử lý một số lỗi thường gặp

### Lỗi xung đột cổng

Nếu Docker báo cổng `3306`, `8080` hoặc `5501` đang được sử dụng, hãy:

1. Tắt ứng dụng đang chiếm cổng đó; hoặc
2. Thay đổi cổng tương ứng trong file `.env`.

Ví dụ:

```env
MYSQL_PORT=3307
BACKEND_PORT=8081
FRONTEND_PORT=5502
```

Sau đó chạy lại:

```bash
docker compose up -d
```

### Database không được khởi tạo lại từ file SQL

Các file SQL trong thư mục `/docker-entrypoint-initdb.d/` chỉ được MySQL thực thi khi khởi tạo database lần đầu với volume dữ liệu trống.

Nếu muốn tạo lại database từ đầu, có thể chạy:

```bash
docker compose down -v
docker compose up -d --build
```

**Cảnh báo:** Thao tác này xóa toàn bộ dữ liệu đang lưu trong các volume của dự án.

### Nạp thêm dữ liệu mẫu từ file SQL

Nếu có file seed dữ liệu riêng, có thể nạp vào database đang chạy:

```bash
docker exec -i sems-mysql mysql -uroot -p sems_db < SEMS_MySQL_Seed_Data_Full.sql
```

Lệnh sẽ yêu cầu nhập mật khẩu MySQL. Sử dụng mật khẩu được cấu hình trong file `.env` hoặc `docker-compose.yml`.

---

## 5. Chạy dự án thủ công (Không dùng Docker)

Nếu không muốn sử dụng Docker, bạn có thể cài đặt và chạy riêng từng thành phần.

Xem hướng dẫn cài đặt và khởi chạy tại:

- [Backend README](backend/README.md)

---

**SEMS – Student Event Management System**  
Developed for Quy Nhon University.
