/* Chi tiết thông báo - lấy từ API GET /student/notifications/{id}, đồng thời đánh dấu đã đọc */
(function () {
  const esc = window.QN.esc;
  const page = document.getElementById("page");
  const CAT = { ADMIN_NOTICE: "Thông báo", EVENT: "Sự kiện", ATTENDANCE: "Điểm danh", TRAINING_SCORE: "Điểm rèn luyện" };
  const pad = (n) => String(n).padStart(2, "0");
  const fmtDate = (v) => { const d = new Date(v); return isNaN(d) ? "" : pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); };

  function showEmpty(msg) {
    page.innerHTML = '<div class="card empty" style="margin-top:32px"><strong>' + esc(msg) + '</strong><a href="notifications.html">Quay lại danh sách thông báo</a></div>';
  }

  const id = Number(new URLSearchParams(location.search).get("id"));
  if (!Number.isInteger(id) || id <= 0) { showEmpty("Không tìm thấy thông báo"); return; }
  if (!window.QNUI.isLoggedIn()) { page.innerHTML = window.QNUI.gate("Bạn cần đăng nhập", "Vui lòng đăng nhập để xem chi tiết thông báo."); return; }

  const api = window.SEMSAuth.api;
  page.innerHTML = '<div class="card empty" style="margin-top:32px"><strong>Đang tải…</strong></div>';

  Promise.all([
    api.studentRequest("GET", "/student/notifications/" + id),
    api.studentRequest("GET", "/student/notifications"),
  ]).then(([detail, all]) => {
    if (!detail.ok) { showEmpty(detail.status === 404 ? "Không tìm thấy thông báo" : (detail.message || "Không thể tải thông báo")); return; }
    const n = detail.data;
    if (!(n.isRead === true || n.isRead === 1)) api.studentRequest("PATCH", "/student/notifications/" + id + "/read");

    const cat = CAT[n.type] || "Thông báo";
    const list = all.ok && all.data && all.data.items ? all.data.items : [];
    const idx = list.findIndex((x) => Number(x.id) === id);
    const next = idx > 0 ? list[idx - 1] : null;               // mới hơn
    const prev = idx > -1 && idx < list.length - 1 ? list[idx + 1] : null; // cũ hơn

    let actions = '<a class="btn" href="notifications.html">&lsaquo; Danh sách thông báo</a>';
    if (n.eventId) actions += '<a class="btn btn-primary" href="event-detail.html?id=' + Number(n.eventId) + '">Xem sự kiện liên quan</a>';
    else if (n.type === "EVENT") actions += '<a class="btn btn-primary" href="event-list.html">Xem danh sách sự kiện</a>';
    else if (n.type === "ATTENDANCE") actions += '<a class="btn btn-primary" href="qr-checkin.html">Đi tới điểm danh QR</a>';

    document.title = n.title + " - Cổng thông tin sinh viên Đại học Quy Nhơn";
    const paras = String(n.content || "").split(/\r?\n+/).filter(Boolean).map((p) => "<p>" + esc(p) + "</p>").join("");

    page.innerHTML =
      '<nav class="crumbs" aria-label="Đường dẫn">' +
        '<a class="back" href="notifications.html">&lsaquo; Quay lại</a>' +
        '<span class="sep">/</span><a href="../auth/home.html">Trang chủ</a>' +
        '<span class="sep">/</span><a href="notifications.html">Thông báo</a>' +
        '<span class="sep">/</span><span aria-current="page">Chi tiết</span>' +
      "</nav>" +
      '<article class="card nd-card">' +
        '<div class="nd-meta"><span class="tag tag-type">' + esc(cat) + "</span><span>" + esc(fmtDate(n.createdAt)) + " - " + esc(n.sender) + '</span><span class="tag tag-public">Công khai</span></div>' +
        '<h1 class="nd-title">' + esc(n.title) + "</h1>" +
        '<div class="nd-body">' + paras + "</div>" +
        '<div class="nd-actions">' + actions + "</div>" +
      "</article>" +
      '<div class="nd-nav">' +
        (prev ? '<a href="notification-detail.html?id=' + Number(prev.id) + '"><small>&lsaquo; Thông báo cũ hơn</small><b>' + esc(prev.title) + "</b></a>" : "<span></span>") +
        (next ? '<a class="next" href="notification-detail.html?id=' + Number(next.id) + '"><small>Thông báo mới hơn &rsaquo;</small><b>' + esc(next.title) + "</b></a>" : "<span></span>") +
      "</div>";
  });
})();
