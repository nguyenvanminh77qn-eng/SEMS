// ==========================================
// DATA - Kho dữ liệu dùng chung của Organizer
// Dữ liệu thật được nạp từ backend trong organizer.html:
//   events   <- GET /api/v1/organizer/events
//   students <- GET /api/v1/organizer/events/{id}/registrations
// Để rỗng: nếu API lỗi thì trang trống thay vì hiện dữ liệu giả.
// (Không đổi thành gán lại biến: code khác dùng splice để cập nhật mảng.)
// ==========================================

const events = [];

const students = [];