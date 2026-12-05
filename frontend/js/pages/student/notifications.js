/* MH-07 - Thông báo của tôi
   Dữ liệu lấy từ API: GET /api/v1/student/notifications (bảng notifications do Admin gửi).
   Đánh dấu đã đọc: PATCH /student/notifications/{id}/read và /student/notifications/read-all. */
(function () {
  const esc = window.QN.esc;
  const PER_PAGE = 5;

  const listEl = document.getElementById("noticeList");
  const pagEl = document.getElementById("pagination");
  const infoEl = document.getElementById("unreadInfo");
  const markAllBtn = document.getElementById("markAll");

  const CAT = { ADMIN_NOTICE: "Thông báo", EVENT: "Sự kiện", ATTENDANCE: "Điểm danh", TRAINING_SCORE: "Điểm rèn luyện" };

  let page = 1;
  let notifications = [];

  const pad = (n) => String(n).padStart(2, "0");
  function fmtDate(v) {
    const d = new Date(v);
    return isNaN(d) ? "" : pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
  }
  function mapItem(x) {
    return {
      id: Number(x.id),
      cat: CAT[x.type] || "Thông báo",
      date: fmtDate(x.createdAt),
      unit: x.sender || "Quản trị hệ thống",
      title: x.title || "",
      sum: x.content || "",
      unread: !(x.isRead === true || x.isRead === 1),
    };
  }
  const isUnread = (n) => n.unread;

  function setMessage(html) {
    listEl.innerHTML = html;
    pagEl.innerHTML = "";
    markAllBtn.disabled = true;
  }

  function render() {
    if (!notifications.length) {
      infoEl.textContent = "Bạn chưa có thông báo nào.";
      setMessage('<div class="card empty"><strong>Chưa có thông báo</strong></div>');
      return;
    }
    const totalPages = Math.ceil(notifications.length / PER_PAGE);
    page = Math.min(Math.max(page, 1), totalPages);
    const items = notifications.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    listEl.innerHTML = items.map((n) => {
      const unread = isUnread(n);
      return (
        '<article class="card notice ' + (unread ? "is-unread" : "is-read") + '">' +
        (unread ? '<span class="dot" title="Chưa đọc"></span><span class="sr-only">Chưa đọc.</span>' : "") +
        '<div class="notice-meta"><span class="tag tag-type">' + esc(n.cat) + "</span><span>" + esc(n.date) + " - " + esc(n.unit) + "</span></div>" +
        '<span class="notice-side"><span class="tag tag-public">Công khai</span></span>' +
        '<h2 class="notice-title">' + esc(n.title) + "</h2>" +
        '<p class="notice-sum">' + esc(n.sum) + "</p>" +
        '<a class="notice-link" href="notification-detail.html?id=' + n.id + '" data-id="' + n.id + '">Xem chi tiết →</a>' +
        "</article>"
      );
    }).join("");

    let html = '<button class="page-btn" data-page="' + (page - 1) + '" aria-label="Trang trước"' + (page === 1 ? " disabled" : "") + ">&lsaquo;</button>";
    for (let i = 1; i <= totalPages; i++) {
      html += '<button class="page-btn" data-page="' + i + '"' + (i === page ? ' aria-current="page"' : "") + ">" + i + "</button>";
    }
    html += '<button class="page-btn" data-page="' + (page + 1) + '" aria-label="Trang sau"' + (page === totalPages ? " disabled" : "") + ">&rsaquo;</button>";
    pagEl.innerHTML = html;

    const unreadCount = notifications.filter(isUnread).length;
    infoEl.textContent = unreadCount ? "Bạn có " + unreadCount + " thông báo chưa đọc." : "Bạn đã đọc hết thông báo.";
    markAllBtn.disabled = unreadCount === 0;
  }

  pagEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-page]");
    if (!b || b.disabled) return;
    page = Number(b.dataset.page);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Nhấn "Xem chi tiết" -> đánh dấu đã đọc trên server (trang chi tiết cũng tự đánh dấu)
  listEl.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-id]");
    if (!link) return;
    const id = Number(link.dataset.id);
    const n = notifications.find((x) => x.id === id);
    if (n && n.unread) {
      n.unread = false;
      window.SEMSAuth.api.studentRequest("PATCH", "/student/notifications/" + id + "/read");
    }
  });

  markAllBtn.addEventListener("click", () => {
    markAllBtn.disabled = true;
    window.SEMSAuth.api.studentRequest("PATCH", "/student/notifications/read-all").then((r) => {
      if (!r.ok) { window.QNUI.toast(r.message || "Không thể cập nhật thông báo."); render(); return; }
      notifications.forEach((n) => { n.unread = false; });
      render();
      window.QNUI.toast("Đã đánh dấu tất cả thông báo là đã đọc.");
    });
  });

  function load() {
    if (!window.QNUI.isLoggedIn()) {
      infoEl.textContent = "";
      setMessage(window.QNUI.gate("Bạn cần đăng nhập", "Vui lòng đăng nhập để xem thông báo của bạn."));
      return;
    }
    setMessage('<div class="card empty"><strong>Đang tải thông báo…</strong></div>');
    window.SEMSAuth.api.studentRequest("GET", "/student/notifications").then((r) => {
      if (!r.ok) {
        infoEl.textContent = "";
        setMessage('<div class="card empty"><strong>' + esc(r.message || "Không thể tải thông báo.") + "</strong></div>");
        return;
      }
      const items = (r.data && r.data.items) || [];
      notifications = items.map(mapItem);
      render();
    });
  }

  load();
})();
