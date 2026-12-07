/* ==========================================================
   Dữ liệu mẫu + hàm tiện ích dùng chung (chưa có backend)
   Khi có API thật, chỉ cần thay dữ liệu ở file này.
   ========================================================== */
window.QN = (function () {
  // "Hôm nay" của bản demo: khớp với tài liệu thiết kế (22/10/2026).
  // Muốn dùng ngày thật, đổi thành: new Date()
  const TODAY = new Date();

  const TYPES = {
    "van-hoa": "Văn hóa",
    "the-thao": "Thể thao",
    "tinh-nguyen": "Tình nguyện",
    "hoc-thuat": "Học thuật",
  };

  const student = {
    name: "Nguyễn Văn A",
    mssv: "4751050099",
    phone: "0901234567",
    email: "4751050099@student.qnu.edu.vn",
  };

  // seats = số chỗ còn lại; points = có điểm rèn luyện
  const events = [
    { id: 16, title: "Hội thảo kỹ năng viết CV", type: "hoc-thuat", date: "2026-09-25", time: "08:00", place: "Hội trường A", seats: 18, points: false },
    { id: 15, title: "Tuần lễ chào tân sinh viên", type: "van-hoa", date: "2026-09-28", time: "07:30", place: "Sân trường", seats: 14, points: true },
    { id: 1, title: "Sinh hoạt lớp bắt đầu tháng", type: "hoc-thuat", date: "2026-10-05", time: "07:30", place: "Phòng A8.07", seats: 32, points: false },
    { id: 2, title: "Hội thảo khởi nghiệp sinh viên", type: "hoc-thuat", date: "2026-10-08", time: "08:00", place: "Hội trường A", seats: 20, points: true },
    { id: 3, title: "Ngày hội hiến máu tình nguyện", type: "tinh-nguyen", date: "2026-10-12", time: "07:00", place: "Sân trường", seats: 58, points: true },
    { id: 4, title: "Giải cờ vua sinh viên", type: "the-thao", date: "2026-10-14", time: "14:00", place: "Nhà đa năng", seats: 12, points: false },
    { id: 5, title: "Giao lưu các câu lạc bộ", type: "van-hoa", date: "2026-10-22", time: "18:00", place: "Khu A8.07", seats: 39, points: false },
    { id: 6, title: "Giải bóng đá của khoa", type: "the-thao", date: "2026-10-24", time: "07:30", place: "Sân vận động trường", seats: 30, points: true },
    { id: 7, title: "Chiến dịch tình nguyện cuối tuần", type: "tinh-nguyen", date: "2026-10-25", time: "07:00", place: "Phòng A8.07", seats: 45, points: true },
    { id: 8, title: "Đêm văn nghệ sinh viên", type: "van-hoa", date: "2026-10-27", time: "18:00", place: "Phòng Hội trường B", seats: 32, points: true },
    { id: 9, title: "Hội thảo kỹ năng nghề nghiệp", type: "hoc-thuat", date: "2026-10-28", time: "08:00", place: "Phòng A8.07", seats: 12, points: true },
    { id: 10, title: "Cuộc thi Olympic Tin học", type: "hoc-thuat", date: "2026-11-03", time: "08:00", place: "Phòng máy B2", seats: 40, points: true },
    { id: 11, title: "Ngày hội việc làm Quy Nhơn", type: "hoc-thuat", date: "2026-11-07", time: "08:00", place: "Hội trường A", seats: 150, points: true },
    { id: 12, title: "Giải bóng chuyền sinh viên", type: "the-thao", date: "2026-11-14", time: "15:00", place: "Nhà đa năng", seats: 24, points: false },
    { id: 13, title: "Dọn vệ sinh bãi biển Quy Nhơn", type: "tinh-nguyen", date: "2026-11-15", time: "06:00", place: "Bãi biển Quy Nhơn", seats: 60, points: true },
    { id: 14, title: "Liên hoan tiếng hát sinh viên", type: "van-hoa", date: "2026-11-20", time: "18:30", place: "Hội trường A", seats: 80, points: true },
  ];


/* ---------- Kết nối sự kiện từ Backend ---------- */

// Chuyển dữ liệu API sang định dạng giao diện Student
function mapApiEvent(e) {
  const start = new Date(e.eventStart);
  const end = new Date(e.eventEnd);

  return {
    id: Number(e.id),
    title: e.name || "Chưa có tên sự kiện",

    // DB chưa có type; điểm rèn luyện lấy từ trainingPoints
    type: "hoc-thuat",
    points: Number(e.trainingPoints || 0) > 0,
    trainingPoints: Number(e.trainingPoints || 0),
    managerName: e.managerName || "",

    date: [
      start.getFullYear(),
      String(start.getMonth() + 1).padStart(2, "0"),
      String(start.getDate()).padStart(2, "0")
    ].join("-"),

    time: String(e.eventStart).substring(11, 16),
    place: e.location || "Chưa cập nhật địa điểm",

    seats: e.capacity == null
      ? 0
      : Math.max(0, Number(e.capacity) - Number(e.registered || 0)),

    // Các trường bổ sung từ Backend
    coverText: e.coverText || "",
    coverData: e.coverData || "",
    description: e.description || "",
    organizerUnit: e.organizerUnit || "",
    eventEnd: end,
    eventStart: start,
    registeredCount: Number(e.registered || 0),
    capacity: e.capacity
  };
}

// Chờ tải dữ liệu trước khi trang Student sử dụng
const eventsReady = (async function () {
  try {
    const result = await window.SEMSAuth.api.publicRequest(
      "GET",
      "/public/events"
    );

    if (!result.ok || !Array.isArray(result.data)) {
      throw new Error(result.message || "Không lấy được danh sách sự kiện");
    }

    const apiEvents = result.data.map(mapApiEvent);

    // Thay dữ liệu mẫu bằng dữ liệu Backend
    events.splice(0, events.length, ...apiEvents);

    // Cập nhật số chỗ gốc
    Object.keys(BASE_SEATS).forEach(k => delete BASE_SEATS[k]);
    events.forEach(e => {
      BASE_SEATS[e.id] = e.seats;
    });

    console.log("Đã tải sự kiện từ Backend:", events.length);
    // Lấy danh sách đăng ký thật của sinh viên từ server
    await syncMyRegs();

  } catch (error) {
    console.error("Không thể tải sự kiện từ Backend:", error);
  }
})();


  /* ---------- Tài khoản thật: mỗi sinh viên có dữ liệu riêng, tài khoản mới bắt đầu từ trống ---------- */
  // Dữ liệu mẫu bên dưới (đã đăng ký / đã tham gia) chỉ dành cho bản demo khi chưa có tài khoản thật.
  const realUser = (function () {
    try {
      if (localStorage.getItem("qn_logged_in") !== "1") return null;
      const sess = JSON.parse(sessionStorage.getItem("sems_session")) || JSON.parse(localStorage.getItem("sems_session"));
      const list = JSON.parse(localStorage.getItem("sems_users")) || [];
      const u = sess ? list.find((x) => x.id === sess.id) : null;
      return u && u.role === "student" ? u : null;
    } catch (e) { return null; }
  })();
  if (realUser) {
    student.name = realUser.fullname || student.name;
    student.mssv = realUser.studentid || student.mssv;
    student.email = realUser.email || student.email;
    student.phone = realUser.phone || "";
  }
  // Khóa localStorage riêng cho từng tài khoản (demo không đăng nhập vẫn dùng khóa cũ)
  const userKey = (k) => (realUser ? k + "_" + realUser.id : k);

  // Đăng ký của sinh viên: registered (sắp tới) | attended (đã tham gia) | cancelled (đã hủy)
  const myRegs = { 5: "registered", 7: "registered", 8: "registered", 9: "registered", 1: "attended", 2: "attended", 3: "attended", 16: "attended" };

  if (realUser) Object.keys(myRegs).forEach((k) => { delete myRegs[k]; });
  // Mã đăng ký thật do server cấp
  const REG_CODES = {};
  // Lịch sử đã tham gia thật từ server: { [eventId]: { registrationId, reviewed, rating, checkedInAt } }
  const HISTORY = {};

  const notifications = [
    { id: 1, cat: "Điểm rèn luyện", date: "22/10/2026", unit: "Phòng Công tác sinh viên", title: "Quy định tích lũy điểm rèn luyện học kỳ I", sum: "Hướng dẫn chi tiết về cách tham gia và tích lũy điểm rèn luyện thông qua các hoạt động của trường.", unread: true },
    { id: 2, cat: "Sự kiện", date: "20/10/2026", unit: "Đoàn Thanh niên", title: "Lịch hoạt động văn hóa, thể thao toàn trường", sum: "Cập nhật lịch các sự kiện hoạt động văn hóa, thể thao trong tháng.", unread: true },
    { id: 3, cat: "Điểm danh", date: "15/10/2026", unit: "Quản trị hệ thống", title: "Hướng dẫn điểm danh bằng QR Code", sum: "Quy trình và những lưu ý khi điểm danh bằng mã QR tại các sự kiện.", unread: false },
    { id: 4, cat: "Sự kiện", date: "10/10/2026", unit: "Khoa CNTT", title: "Thông báo mở đăng ký sự kiện Coder Tour", sum: "Thông tin thời gian, địa điểm và hạn đăng ký tham gia.", unread: false },
    { id: 5, cat: "Điểm rèn luyện", date: "01/10/2026", unit: "Phòng Công tác sinh viên", title: "Thời hạn khiếu nại điểm rèn luyện", sum: "Sinh viên có thắc mắc về điểm rèn luyện gửi phản hồi trong thời hạn quy định.", unread: false },
    { id: 6, cat: "Sự kiện", date: "29/09/2026", unit: "Đoàn Thanh niên", title: "Mở đăng ký Giải bóng đá của khoa", sum: "Các đội đăng ký thi đấu trước ngày 20/10 tại văn phòng Đoàn khoa.", unread: false },
    { id: 7, cat: "Điểm danh", date: "25/09/2026", unit: "Quản trị hệ thống", title: "Điểm danh cần gửi ảnh minh chứng", sum: "Từ tháng 10, quét QR xong cần gửi thêm ảnh có mặt tại sự kiện để được ghi nhận.", unread: false },
    { id: 8, cat: "Điểm rèn luyện", date: "20/09/2026", unit: "Phòng Công tác sinh viên", title: "Công bố điểm rèn luyện học kỳ II năm học 2025–2026", sum: "Sinh viên xem điểm rèn luyện trên cổng thông tin và phản hồi nếu có sai sót.", unread: false },
    { id: 9, cat: "Sự kiện", date: "18/09/2026", unit: "Khoa Kinh tế", title: "Hội thảo kỹ năng nghề nghiệp mở đăng ký", sum: "Hội thảo dành cho sinh viên năm cuối, số lượng có hạn.", unread: false },
    { id: 10, cat: "Sự kiện", date: "12/09/2026", unit: "Đoàn Thanh niên", title: "Chiến dịch tình nguyện cuối tuần", sum: "Kêu gọi sinh viên tham gia hoạt động tình nguyện tại địa phương.", unread: false },
    { id: 11, cat: "Điểm danh", date: "05/09/2026", unit: "Quản trị hệ thống", title: "Cập nhật quy định điểm danh muộn", sum: "Sinh viên điểm danh sau giờ bắt đầu nhưng còn trong khung giờ cho phép sẽ được ghi nhận là đến muộn.", unread: false },
    { id: 12, cat: "Điểm rèn luyện", date: "01/09/2026", unit: "Phòng Công tác sinh viên", title: "Kế hoạch đánh giá điểm rèn luyện năm học mới", sum: "Thời gian, hình thức và tiêu chí đánh giá điểm rèn luyện năm học 2026–2027.", unread: false },
  ];

  /* ---------- hàm tiện ích ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const toKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const fmtDMY = (d) => pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();

  function statusOf(ev) {
    if (ev && ev.eventStart && ev.eventEnd) {
      const now = Date.now();
      const s = new Date(ev.eventStart).getTime();
      const e = new Date(ev.eventEnd).getTime();
      if (Number.isFinite(s) && Number.isFinite(e)) {
        if (now > e) return "ended";
        if (now >= s) return "ongoing";
        return "upcoming";
      }
    }
    const d = parseDate(ev.date).getTime();
    const t = dayStart(TODAY).getTime();
    if (d < t) return "ended";
    if (d === t) return "ongoing";
    return "upcoming";
  }
  const STATUS_LABEL = { ended: "Đã kết thúc", ongoing: "Đang diễn ra", upcoming: "Sắp diễn ra" };
  const STATUS_CLASS = { ended: "tag-ended", ongoing: "tag-live", upcoming: "tag-soon" };

  // Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const byId = (id) => events.find((e) => e.id === Number(id));

  // HTML ô lịch: THG 10 / 22
  function dateTile(ev) {
    const d = parseDate(ev.date);
    const cls = statusOf(ev) === "ended" ? " is-past" : ev.points ? " is-points" : "";
    return '<div class="date-tile' + cls + '" aria-hidden="true"><span class="m">THG ' + (d.getMonth() + 1) + '</span><span class="d">' + d.getDate() + "</span></div>";
  }

  function typeTag(ev) { return '<span class="tag tag-type">' + TYPES[ev.type] + "</span>"; }
  function statusTag(ev) { const s = statusOf(ev); return '<span class="tag ' + STATUS_CLASS[s] + '">' + STATUS_LABEL[s] + "</span>"; }
  function pointsTag(ev) { return ev.points ? '<span class="tag tag-points">Có điểm rèn luyện</span>' : ""; }


  /* ---------- Đăng ký / hủy đăng ký (lưu localStorage, chồng lên dữ liệu mẫu) ---------- */
  // Sức chứa gốc của từng sự kiện - lấy TRƯỚC khi trừ chỗ đã đăng ký, để tổng số chỗ không bị đổi theo
  const BASE_SEATS = {};
  events.forEach((e) => { BASE_SEATS[e.id] = e.seats; });

  const REG_KEY = userKey("qn_regs");
  let overlay = {};
  try { overlay = JSON.parse(localStorage.getItem(REG_KEY)) || {}; } catch (e) { overlay = {}; }
  Object.keys(overlay).forEach((id) => {
    const ev = events.find((e) => e.id === Number(id));
    if (!ev) return;
    const was = myRegs[id] === "registered", now = overlay[id] === "registered";
    if (was && !now) ev.seats++;
    if (!was && now) ev.seats--;
    myRegs[id] = overlay[id];
  });
    async function syncMyRegs() {
    try {
      if (localStorage.getItem("qn_logged_in") !== "1") return;
      const res = await window.SEMSAuth.api.studentRequest("GET", "/student/registrations");
      if (!res || !res.ok || !Array.isArray(res.data)) return;
      const onServer = {};
      res.data.forEach((r) => {
        if (!r.event) return;
        onServer[r.event.id] = true;
        myRegs[r.event.id] = "registered";
        overlay[r.event.id] = "registered";
        REG_CODES[r.event.id] = r.registrationCode;
      });
      Object.keys(myRegs).forEach((k) => { if (myRegs[k] === "registered" && !onServer[k]) delete myRegs[k]; });
      Object.keys(overlay).forEach((k) => { if (overlay[k] === "registered" && !onServer[k]) delete overlay[k]; });
      try { localStorage.setItem(REG_KEY, JSON.stringify(overlay)); } catch (e) { /* bỏ qua */ }
    } catch (e) {
      console.warn("Không đồng bộ được danh sách đăng ký:", e);
    }
    await syncHistory();
  }

  // Sự kiện đã điểm danh (PRESENT / LATE) chuyển từ "Sắp tới" sang "Lịch sử đã tham gia"
  async function syncHistory() {
    try {
      if (localStorage.getItem("qn_logged_in") !== "1") return;
      const res = await window.SEMSAuth.api.studentRequest("GET", "/student/registrations/history");
      if (!res || !res.ok || !Array.isArray(res.data)) return;
      Object.keys(HISTORY).forEach((k) => { delete HISTORY[k]; });
      res.data.forEach((h) => {
        if (!h.event) return;
        HISTORY[h.event.id] = {
          registrationId: h.registrationId,
          reviewed: !!h.reviewed,
          rating: h.rating == null ? null : h.rating,
          checkedInAt: h.checkedInAt || null,
        };
        REG_CODES[h.event.id] = h.registrationCode || REG_CODES[h.event.id];
        myRegs[h.event.id] = "attended";
      });
    } catch (e) {
      console.warn("Không đồng bộ được lịch sử tham gia:", e);
    }
  }

  async function setReg(id, status, extra) {
    const ev = byId(id);
    const path = "/student/events/" + id + "/registrations";
    const result = await window.SEMSAuth.api.studentRequest(
      status === "registered" ? "POST" : "DELETE", path, extra || {}
    );
    if (!result || !result.ok) {
      throw new Error((result && result.message) || "Không thể kết nối máy chủ");
    }
    if (status === "registered" && result.data && result.data.registrationCode) {
      REG_CODES[id] = result.data.registrationCode;
    }
    const was = myRegs[id] === "registered", now = status === "registered";
    if (was && !now) ev.seats++;
    if (!was && now) ev.seats = Math.max(0, ev.seats - 1);
    myRegs[id] = status;
    overlay[id] = status;
    try { localStorage.setItem(REG_KEY, JSON.stringify(overlay)); } catch (e) { /* bỏ qua */ }
  }

  // "Bây giờ" của bản demo = ngày TODAY + giờ phút thật của máy
  function nowDemo() {
    const n = new Date();
    return new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate(), n.getHours(), n.getMinutes());
  }

  // Như nowDemo() nhưng có cả giây - dùng cho đồng hồ đếm ngược
  function nowDemoSec() {
    const n = new Date();
    return new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate(), n.getHours(), n.getMinutes(), n.getSeconds());
  }

  /* ---------- Thông tin mở rộng của sự kiện ---------- */
  const TOTAL = { 9: 60 };
  const POINTS = { 6: 10 };
  const ORG_BY_TYPE = { "van-hoa": "Đoàn Thanh niên", "the-thao": "Khoa Giáo dục thể chất", "tinh-nguyen": "Hội Sinh viên", "hoc-thuat": "Phòng Công tác sinh viên" };
  const ORG = { 9: "Đoàn Thanh niên" };

  function info(ev) {
    const d = parseDate(ev.date);
    const [h, m] = ev.time.split(":").map(Number);
    const start = ev.eventStart ? new Date(ev.eventStart) : new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
    const end = ev.eventEnd ? new Date(ev.eventEnd) : new Date(start.getTime() + 3 * 3600000);
    const deadline = start; // được đăng ký cho đến đúng giờ bắt đầu sự kiện
    const base = BASE_SEATS[ev.id] != null ? BASE_SEATS[ev.id] : ev.seats;
    const total = ev.capacity != null ? Number(ev.capacity) : (TOTAL[ev.id] || base + 20 + ((ev.id * 7) % 30));
    return {
      start, end, deadline, total,
      registered: Math.max(0, total - ev.seats),
      points: ev.trainingPoints != null ? Number(ev.trainingPoints) : (ev.points ? POINTS[ev.id] || 5 : 0),
      organizer: ev.organizerUnit || ev.managerName || ORG[ev.id] || ORG_BY_TYPE[ev.type],
      code: REG_CODES[ev.id] || ("DK-" + (1000 + ev.id * 42)),
      range: fmtDMY(d) + " - " + ev.time + " đến " + pad(end.getHours()) + ":" + pad(end.getMinutes()),
    };
  }

  function conflictOf(ev) {
    const a = info(ev);
    return events.find((o) => {
      if (o.id === ev.id || myRegs[o.id] !== "registered") return false;
      const b = info(o);
      return a.start < b.end && b.start < a.end;
    });
  }

  // Kiểm tra điều kiện đăng ký: { ok, msg }
  function checkRegister(ev) {
    const i = info(ev);
    if (statusOf(ev) === "ended") return { ok: false, msg: "Sự kiện đã kết thúc nên không thể đăng ký." };
    if (myRegs[ev.id] === "registered") return { ok: false, msg: "Bạn đã đăng ký sự kiện này rồi." };
    // Công tắc test: localStorage.setItem('qn_dev_skip_deadline','1') để bỏ qua hạn đăng ký (backend cũng phải tắt REGISTRATION_ENFORCE_DEADLINE)
    const skipDeadline = (function () { try { return localStorage.getItem("qn_dev_skip_deadline") === "1"; } catch (e) { return false; } })();
    if (!skipDeadline && nowDemo() > i.deadline) return { ok: false, msg: "Đã quá hạn đăng ký của sự kiện này." };
    if (ev.seats <= 0) return { ok: false, msg: "Sự kiện đã hết chỗ." };
    const c = conflictOf(ev);
    if (c) {
      const ci = info(c);
      const fmt = (x) => pad(x.getHours()) + ":" + pad(x.getMinutes()) + " " + fmtDMY(x);
      return { ok: false, msg: "Sự kiện này trùng lịch với “" + c.title + "” (" + fmt(ci.start) + " - " + fmt(ci.end) + ") mà bạn đã đăng ký." };
    }
    return { ok: true };
  }
  const canCancel = (ev) => info(ev).start - nowDemo() > 24 * 3600000;

  /* ---------- Biểu tượng theo loại sự kiện ---------- */
  function icon(type, size) {
    const paths = {
      "van-hoa": '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
      "the-thao": '<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 5h-5L8 10z"/><path d="M12 3v4M16 10l4-1M14.5 15l2.5 4M9.5 15 7 19M8 10 4 9"/>',
      "tinh-nguyen": '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
      "hoc-thuat": '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11.5V16c0 1.4 2.2 3 5 3s5-1.6 5-3v-4.5"/>',
    };
    const n = size || 44;
    return '<svg width="' + n + '" height="' + n + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[type] + "</svg>";
  }

  // Lưu thông báo cần hiện ở trang kế tiếp (dùng sau khi hủy đăng ký, gửi đánh giá)
  function flash(msg) { try { sessionStorage.setItem("qn_flash", msg); } catch (e) { /* bỏ qua */ } }
  function takeFlash() { try { const m = sessionStorage.getItem("qn_flash"); sessionStorage.removeItem("qn_flash"); return m; } catch (e) { return null; } }

  return { eventsReady, userKey, realUser, HISTORY, syncHistory, setReg, nowDemo, nowDemoSec, info, conflictOf, checkRegister, canCancel, icon, flash, takeFlash, TODAY, TYPES, student, events, myRegs, notifications, pad, dayStart, parseDate, toKey, fmtDMY, statusOf, STATUS_LABEL, norm, esc, byId, dateTile, typeTag, statusTag, pointsTag };
})();
/* ==========================================================
   JS dùng chung: thanh điều hướng, breadcrumb, toast
   Mỗi trang khai báo <body data-nav="..."> để đánh dấu mục đang chọn.
   ========================================================== */
(function () {
  // Các trang đã làm xong. Trang nào chưa có trong danh sách này sẽ hiện
  // thông báo "sẽ có ở đợt sau" thay vì mở trang lỗi 404.
  // => Khi làm thêm trang mới, chỉ cần thêm tên file vào đây.
  const BUILT = [
    "notifications.html",
    "notification-detail.html",
    "news.html",
    "news-detail.html",
    "activity-calendar.html",
    "my-events.html",
    "qr-checkin.html",
    "event-list.html",
    "event-detail.html",
    "event-register.html",
    "event-review.html",
  ];

  const ICON = {
    chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    qr: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h3M20 17v4"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  };

  /* ---------- Đăng nhập: dùng chung phiên đăng nhập với trang auth (../auth/) ---------- */
  const LOGIN_KEY = "qn_logged_in";          // cờ do auth-core.js bật khi sinh viên đăng nhập
  const AUTH = "../auth/";
  const readJSON = (k, store) => { try { return JSON.parse((store || localStorage).getItem(k)); } catch (e) { return null; } };
  function isLoggedIn() { try { return localStorage.getItem(LOGIN_KEY) === "1"; } catch (e) { return false; } }

  // Người dùng hiện tại (tên, MSSV, ảnh đại diện) lấy từ kho tài khoản của trang auth
  function currentUser() {
    if (!isLoggedIn()) return null;
    const sess = readJSON("sems_session", sessionStorage) || readJSON("sems_session");
    const list = readJSON("sems_users") || [];
    const u = sess ? list.find((x) => x.id === sess.id) : null;
    if (u && u.role === "student") return { name: u.fullname, mssv: u.studentid, avatar: u.avatar };
    const s = window.QN.student;
    return { name: s.name, mssv: s.mssv, avatar: null };
  }

  // Chuyển sang trang đăng nhập của auth, đăng nhập xong quay lại đúng trang sinh viên đang xem
  function goLogin() {
    const page = location.pathname.split("/").pop() + location.search + location.hash;
    try { if (/^[\w-]+\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/.test(page)) sessionStorage.setItem("sems_next", JSON.stringify("../student/" + page)); } catch (e) { /* bỏ qua */ }
    location.href = AUTH + "login.html";
  }

  // Hộp thoại "Bạn cần đăng nhập" - dùng chung với trang auth (SEMSAuth.requireLogin trong auth-core.js).
  // href: liên kết khách vừa bấm (tương đối trong pages/student/); đăng nhập xong sẽ quay lại đúng trang đó.
  function requireLogin(msg, href) {
    const target = /^[\w-]+\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/.test(href || "") ? "../student/" + href : null;
    if (window.SEMSAuth && window.SEMSAuth.requireLogin) window.SEMSAuth.requireLogin(msg, target);
    else goLogin();
  }

  // Trang khai báo <body data-guard="auth"> thì khách phải đăng nhập mới được xem (giống trang auth).
  // Khách mở thẳng đường dẫn -> chuyển sang trang đăng nhập, đăng nhập xong quay lại đúng trang này.
  function guardPage() {
    if (document.body.getAttribute("data-guard") !== "auth" || isLoggedIn()) return false;
    document.documentElement.style.visibility = "hidden";
    try { sessionStorage.setItem("sems_flash", JSON.stringify({ type: "info", message: "Vui lòng đăng nhập để tiếp tục." })); } catch (e) { /* bỏ qua */ }
    goLogin();
    return true;
  }

  function logout() {
    if (window.SEMSAuth && typeof window.SEMSAuth.logout === "function") {
      window.SEMSAuth.logout(AUTH + "home.html");
      return;
    }
    try {
      localStorage.removeItem("sems_session"); sessionStorage.removeItem("sems_session");
      localStorage.removeItem(LOGIN_KEY);
      sessionStorage.setItem("sems_flash", JSON.stringify({ type: "success", message: "Bạn đã đăng xuất." }));
    } catch (e) { /* bỏ qua */ }
    location.href = AUTH + "home.html";
  }

  // Khối thay thế cho nội dung cá nhân khi chưa đăng nhập
  function gateHTML(title, text) {
    return (
      '<section class="card login-gate"><div class="gate-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></div>' +
      "<h2>" + title + "</h2><p>" + text + '</p><button class="btn btn-primary" type="button" data-login>Đăng nhập</button></section>'
    );
  }

  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function headerHTML(active) {
    const eventsActive = ["events", "my-events", "register"].indexOf(active) > -1;
    const u = currentUser();
    // Khách bấm vào mục có data-gate sẽ thấy hộp thoại "Bạn cần đăng nhập" (giống header trang auth)
    const gate = (msg) => (u ? "" : ' data-gate="' + esc(msg) + '"');
    const a = (key, href, text, msg) =>
      '<a class="nav-link' + (active === key ? " is-active" : "") + '" href="' + href + '"' + (active === key ? ' aria-current="page"' : "") + (msg ? gate(msg) : "") + ">" + text + "</a>";
    const m = (key, href, text, msg) =>
      '<a href="' + href + '"' + (active === key ? ' class="is-active" aria-current="page"' : "") + gate(msg) + ' role="menuitem">' + text + "</a>";

    return (
      '<header class="site-header" id="siteHeader"><div class="container nav-inner">' +
      '<a class="brand" href="../auth/home.html" aria-label="Đại học Quy Nhơn - Cổng thông tin sinh viên">' +
      '<img class="brand-mark" src="../../images/student/logo.png" width="46" height="46" alt="">' +
      '<span><span class="brand-name">Đại học Quy Nhơn</span><span class="brand-sub">Cổng thông tin sinh viên</span></span></a>' +
      '<button class="nav-toggle" id="navToggle" aria-label="Mở menu" aria-expanded="false" aria-controls="mainNav">' + ICON.menu + "</button>" +
      '<nav class="nav" id="mainNav" aria-label="Điều hướng chính">' +
      a("home", "../auth/home.html", "Trang chủ") +
      '<div class="has-menu" id="eventsMenu">' +
      '<button class="nav-trigger' + (eventsActive ? " is-active" : "") + '" type="button" aria-haspopup="true" aria-expanded="false">Sự kiện ' + ICON.chevron + "</button>" +
      '<div class="menu" role="menu">' +
      m("events", "event-list.html", "Danh sách sự kiện", "Vui lòng đăng nhập để xem danh sách sự kiện.") +
      m("my-events", "my-events.html", "Sự kiện của tôi", "Vui lòng đăng nhập để xem sự kiện của bạn.") +
      m("managed-events", "../organizer/organizer.html", "Sự kiện được quản lý", "Vui lòng đăng nhập để xem các sự kiện bạn được giao quản lý.") +
      "</div></div>" +
      a("calendar", "activity-calendar.html", "Lịch hoạt động", "Vui lòng đăng nhập để xem lịch hoạt động.") +
      a("news", "news.html", "Tin tức") +
      a("notices", "notifications.html", "Thông báo") +
      "</nav>" +
      '<div class="nav-actions">' +
      '<a class="btn-qr' + (active === "qr" ? " is-active" : "") + '" href="qr-checkin.html"' + gate("Vui lòng đăng nhập để dùng mã QR điểm danh.") + '>' + ICON.qr + "Quét QR điểm danh</a>" +
      (u
        ? '<div class="has-menu" id="accountMenu"><button class="account" type="button" aria-haspopup="true" aria-expanded="false"' + (u.mssv ? ' title="MSSV ' + esc(u.mssv) + '"' : "") + '><span class="avatar">' + (u.avatar ? '<img src="' + esc(u.avatar) + '" alt="">' : ICON.user) + "</span>" + esc(u.name) + ICON.chevron + '</button>' +
          '<div class="menu menu-right" role="menu"><div class="menu-who"><b>' + esc(u.name) + "</b><span>Sinh viên" + (u.mssv ? " – " + esc(u.mssv) : "") + '</span></div>' +
          '<a href="../auth/profile.html" role="menuitem">Thông tin cá nhân</a>' +
          '<button type="button" role="menuitem" id="logoutBtn" data-logout>Đăng xuất</button></div></div>'
        : '<a class="hbtn" href="../auth/register.html">Đăng ký</a><a class="hbtn pri" href="../auth/login.html" id="loginBtn" data-login>Đăng nhập</a>') +
      "</div></div></header>"
    );
  }

  function toast(msg) {
    let t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("is-show"), 2600);
  }

  function goBack(e) {
    e.preventDefault();
    if (history.length > 1) history.back();
    else location.href = "../auth/home.html";
  }

  function init() {
    const active = document.body.dataset.nav || "";
    const slot = document.getElementById("siteHeaderSlot");
    if (slot) slot.outerHTML = headerHTML(active);

    const header = document.getElementById("siteHeader");
    document.addEventListener("click", (e) => { const b = e.target.closest("[data-login]"); if (b) { e.preventDefault(); goLogin(); } });
    document.addEventListener("click", (e) => {
      const g = e.target.closest("[data-gate]");
      if (!g || isLoggedIn()) return;
      e.preventDefault();
      requireLogin(g.getAttribute("data-gate"), g.getAttribute("href"));
    });
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) logoutBtn.addEventListener("click", logout);
    const accMenu = document.getElementById("accountMenu");
    if (accMenu) {
      const t = accMenu.querySelector(".account");
      t.addEventListener("click", (e) => { e.stopPropagation(); const o = accMenu.classList.toggle("is-open"); t.setAttribute("aria-expanded", String(o)); });
      document.addEventListener("click", (e) => { if (!accMenu.contains(e.target)) accMenu.classList.remove("is-open"); });
    }
    const toggle = document.getElementById("navToggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = header.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }

    const menuWrap = document.getElementById("eventsMenu");
    if (menuWrap) {
      const trigger = menuWrap.querySelector(".nav-trigger");
      const setOpen = (v) => { menuWrap.classList.toggle("is-open", v); trigger.setAttribute("aria-expanded", String(v)); };
      trigger.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!menuWrap.classList.contains("is-open")); });
      document.addEventListener("click", (e) => { if (!menuWrap.contains(e.target)) setOpen(false); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    }

    const fm = window.QN.takeFlash(); if (fm) setTimeout(() => toast(fm), 300);
    document.querySelectorAll("[data-back]").forEach((el) => el.addEventListener("click", goBack));

    // Liên kết tới trang chưa làm -> hiện thông báo thay vì lỗi 404
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!/^[\w-]+\.html(\?.*)?$/.test(href)) return;
      const file = href.split("?")[0];
      if (BUILT.indexOf(file) === -1) {
        e.preventDefault();
        toast("Trang này sẽ được thêm ở đợt sau.");
      }
    });
  }

  window.QNUI = { toast, ICON, isLoggedIn, openLogin: goLogin, requireLogin, gate: gateHTML };
  if (guardPage()) return;   // khách vào trang cần đăng nhập: đã chuyển sang trang đăng nhập, không dựng giao diện nữa
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
