# SEMS Backend (Spring Boot)

Module hiện có: **Authentication & Core Security** (Phương) cùng các thành phần dùng chung
(`SecurityConfig`, JWT, `ApiResponse`, `GlobalExceptionHandler`, exception chung).

## Yêu cầu
- JDK 17 trở lên, Maven 3.9+
- MySQL 8.0.16+ đã chạy file `SEMS_MySQL_Create_Database.sql` (tạo database `sems_db`)

## Chạy
```bash
cd backend
mvn spring-boot:run
```
API chạy tại `http://localhost:8080`. Cấu hình mặc định nằm ở `src/main/resources/application.properties`,
ghi đè bằng biến môi trường (không commit mật khẩu thật):

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | K?t n?i MySQL | Cung c?p qua bi?n m?i tr??ng |
| `JWT_SECRET` | Kh?a k? JWT, t?i thi?u 32 k? t? | Cung c?p qua bi?n m?i tr??ng |
| `MAIL_ENABLED` | `true` để gửi email thật | `false` (OTP in ra console) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP | Gmail 587 |
| `SEED_ENABLED` | Tạo 3 tài khoản mẫu | `true` |

Trước khi chạy backend, khởi động MySQL và nạp toàn bộ file `SEMS_MySQL_Create_Database.sql` một lần trong MySQL Workbench. File tự tạo/cập nhật schema `sems_db`; không cần chạy migration riêng. Mặc định backend kết nối bằng `root` với mật khẩu rỗng. Nếu MySQL trên máy có mật khẩu, đặt `DB_PASSWORD` trong terminal chạy backend (và `DB_USERNAME` nếu không dùng `root`).

Để chạy giao diện, mở terminal thứ hai tại thư mục gốc của dự án:

```powershell
node .\frontend\server.js
```

Mở `http://localhost:5501`; trang đăng nhập sẽ hiện ở địa chỉ gốc.

Email được tắt mặc định (`MAIL_ENABLED=false`), nên OTP chỉ được in vào console và không có thư nào được gửi. Muốn gửi email thật, bật `MAIL_ENABLED=true` và cấu hình thông tin SMTP hợp lệ (`MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`); tài khoản mới do Admin tạo sẽ chỉ được ghi nhận khi gửi mật khẩu tạm thời thành công.

Với Gmail, hãy bật xác minh 2 bước và dùng **Mật khẩu ứng dụng** cho `MAIL_PASSWORD` (không dùng mật khẩu đăng nhập Gmail). Đặt các biến môi trường cho tiến trình backend trước khi chạy:

```text
MAIL_ENABLED=true
MAIL_HOST=${MAIL_HOST}
MAIL_PORT=587
MAIL_USERNAME=${MAIL_USERNAME}
MAIL_PASSWORD=${MAIL_PASSWORD}
MAIL_FROM=${MAIL_FROM}
```

Không ghi mật khẩu ứng dụng vào source code hoặc commit lên Git. Khi tạo tài khoản, mã sinh viên đã tồn tại sẽ trả lỗi và không tạo tài khoản trùng. Nếu SMTP tắt hoặc gửi thư thất bại, thao tác tạo bị từ chối và giao dịch tài khoản được rollback; cấu hình SMTP rồi thử lại.

Sinh viên tự đăng ký, Organizer và tài khoản do Admin tạo đều phải dùng email trường dạng `ten` + đúng 10 số mã sinh viên + `@st.qnu.edu.vn` (ví dụ `minh4751050189@st.qnu.edu.vn`); 10 số trong email phải khớp mã sinh viên trong hồ sơ. Tài khoản Admin dùng email tên miền chính thức `@qnu.edu.vn` hoặc `@st.qnu.edu.vn`.

Mật khẩu tạm do Admin cấp có hiệu lực **24 giờ**. Tài khoản được tạo mới sẽ có cột `users.temporary_password_expires_at`; tài khoản có mật khẩu thường để cột này là `NULL`. File `SEMS_MySQL_Create_Database.sql` đã gồm schema mới và các cập nhật migration có kiểm tra trước khi thêm cột, khóa ngoại hoặc index, nên có thể chạy lại trên database hiện có mà không cần xóa database. File cũng cập nhật địa chỉ email của đúng hai tài khoản demo cũ đã công bố, không thay đổi email người dùng khác. Nếu mật khẩu tạm hết hạn, người dùng có thể yêu cầu mật khẩu mới ở trang đăng nhập bằng email và mã sinh viên; email SMTP phải được cấu hình.


## Tài khoản mẫu (khi `SEED_ENABLED=true`)
| Email | Mật khẩu | Vai trò |
|---|---|---|
| admin@qnu.edu.vn | ${DEMO_PASSWORD} | ADMIN |
| organizer4751050248@st.qnu.edu.vn | ${DEMO_PASSWORD} | ORGANIZER |
| nguyen4751050247@st.qnu.edu.vn | ${DEMO_PASSWORD} | STUDENT |

## Endpoint (prefix `/api/v1`)
| Method | URL | Quyền | Chức năng |
|---|---|---|---|
| POST | `/auth/register` | công khai | Đăng ký sinh viên, gửi OTP xác thực email |
| POST | `/auth/verify-email` | công khai | Xác thực email bằng OTP |
| POST | `/auth/resend-otp` | công khai | Gửi lại OTP (`purpose` tùy chọn) |
| POST | `/auth/login` | công khai | Đăng nhập bằng email + mật khẩu |
| POST | `/auth/refresh` | công khai | Đổi refresh token lấy cặp token mới |
| POST | `/auth/logout` | công khai | Thu hồi refresh token |
| POST | `/auth/forgot-password` | công khai | Gửi OTP đặt lại mật khẩu |
| POST | `/auth/temporary-password/resend` | công khai | Cấp lại mật khẩu tạm đã hết hạn khi email và mã sinh viên khớp |
| POST | `/auth/verify-reset-otp` | công khai | Kiểm tra OTP quên mật khẩu (chưa đổi mật khẩu, chưa tiêu thụ mã) |
| POST | `/auth/reset-password` | công khai | Đặt lại mật khẩu bằng OTP |
| GET | `/auth/me` | đã đăng nhập | Tài khoản hiện tại |
| PATCH | `/auth/me` | đã đăng nhập | Sửa họ tên, SĐT, giới tính, lớp, khoa (email và mã sinh viên không đổi) |
| PATCH | `/auth/me/password` | đã đăng nhập | Đổi mật khẩu; trả cặp token mới cho thiết bị hiện tại, các thiết bị khác phải đăng nhập lại |
| GET | `/admin/roles` | ADMIN | Danh sách vai trò |
| GET | `/admin/users` | ADMIN | Danh sách tài khoản trong database |
| POST | `/admin/users` | ADMIN | Tạo tài khoản sinh viên/Organizer, gửi mật khẩu tạm thời qua email |
| PATCH | `/admin/users/{id}` | ADMIN | Cập nhật thông tin tài khoản |
| PATCH | `/admin/users/{id}/status` | ADMIN | Khóa hoặc mở khóa tài khoản |
| DELETE | `/admin/users/{id}` | ADMIN | Vô hiệu hóa tài khoản (không xóa dữ liệu lịch sử) |
| GET, POST | `/admin/events` | ADMIN | Danh sách và tạo sự kiện |
| PUT | `/admin/events/{id}` | ADMIN | Cập nhật sự kiện đang khóa |
| PATCH | `/admin/events/{id}/status` | ADMIN | Khóa, mở khóa hoặc hủy sự kiện |
| DELETE | `/admin/events/{id}` | ADMIN | Ẩn sự kiện chưa bắt đầu và chưa có đăng ký |
| GET, POST | `/admin/news` | ADMIN | Danh sách và tạo tin tức trong database |
| PUT, DELETE | `/admin/news/{id}` | ADMIN | Cập nhật hoặc xóa tin tức |
| GET | `/admin/training-scores` | ADMIN | Danh sách điểm rèn luyện đã nhập |
| GET | `/admin/training-scores/{id}/activities` | ADMIN | Hoạt động chi tiết của một bảng điểm |
| GET, POST | `/admin/notifications` | ADMIN | Lịch sử gửi và gửi thông báo tới người nhận |
| GET | `/admin/analytics/overview` | ADMIN | Tổng quan số liệu hệ thống từ database |
| GET | `/admin/analytics/events?year=2026` | ADMIN | Thống kê sự kiện theo tháng từ `events` |
| GET | `/admin/analytics/students?year=2026` | ADMIN | Lượt đăng ký, sinh viên duy nhất, điểm danh và thống kê theo sự kiện |
| GET | `/admin/analytics/registrations?year=2026` | ADMIN | Đăng ký, điểm danh và đánh giá từ database |
| GET | `/admin/analytics/units?year=2026` | ADMIN | Xếp hạng đơn vị theo sự kiện và sinh viên tham gia |

Các danh sách quản trị lấy dữ liệu từ database và hiển thị trạng thái rỗng khi chưa có bản ghi; không tự chèn dữ liệu biểu đồ, điểm rèn luyện hay thông báo mẫu.

Ví dụ:
```bash
curl -X POST localhost:8080/api/v1/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@qnu.edu.vn","password":"${ADMIN_PASSWORD}"}'

curl localhost:8080/api/v1/auth/me -H "Authorization: Bearer <accessToken>"
```

## Quy tắc bảo mật đã áp dụng
- Mật khẩu băm BCrypt; access token JWT 15 phút; refresh token ngẫu nhiên 7 ngày, DB chỉ lưu SHA-256, xoay vòng mỗi lần refresh.
- Sai mật khẩu 5 lần khóa 15 phút (`users.failed_login_count`, `locked_until`).
- OTP 6 chữ số, hiệu lực 5 phút, tối đa 5 lần nhập sai, chờ 60 giây mới gửi lại.
- `forgot-password` và `resend-otp` luôn trả thành công để không lộ email nào đã đăng ký.
- Đặt lại hoặc đổi mật khẩu sẽ thu hồi mọi refresh token.

## Cho các module khác
- Lấy tài khoản hiện tại: `SecurityUtils.requireCurrentUserId()` hoặc `@AuthenticationPrincipal AuthenticatedUser`. Không tin `userId`/`role` do client gửi.
- URL `/api/v1/admin/**` yêu cầu ADMIN, `/api/v1/organizer/**` yêu cầu ORGANIZER; hoặc dùng `@PreAuthorize("hasRole('...')")`.
- Endpoint cần mở công khai: báo Phương thêm vào `PUBLIC_ENDPOINTS` trong `SecurityConfig`.
- Trả `ApiResponse<T>`, danh sách phân trang trả `PageResponse<T>`, ném `BusinessException` / `ResourceNotFoundException` / `DuplicateResourceException`.
- Hàm vừa ghi DB vừa ném `BusinessException` (ví dụ đếm số lần sai) phải dùng `@Transactional(noRollbackFor = BusinessException.class)`.
- `StudentProfileWriter` đang ghi tạm bảng `students` lúc đăng ký; Hòa thay bằng service của module student khi sẵn sàng.
