/* MH-10 - Mã QR điểm danh
   Luồng: chọn sự kiện -> quét QR -> (QR hợp lệ) hộp thoại gửi ảnh minh chứng -> xác nhận.
   Quét QR xong CHƯA phải là đã điểm danh; chỉ khi gửi ảnh và nhấn "Xác nhận" mới được ghi nhận.

   Định dạng nội dung mã QR của bản demo:  QNU|<mã sự kiện>|<ok | expired>
   (Khi có backend, thay hàm validate() bằng lời gọi API kiểm tra mã.) */
(function () {
  const Q = window.QN;
  if (!window.QNUI.isLoggedIn()) {
    document.querySelector("main .panel").outerHTML = window.QNUI.gate("Đăng nhập để điểm danh", "Bạn cần đăng nhập để chọn sự kiện đã đăng ký và điểm danh bằng mã QR.");
    return;
  }
  const { events, myRegs, student, esc } = Q;
  const $ = (id) => document.getElementById(id);

  const els = {
    select: $("eventSelect"), status: $("eventStatus"), steps: $("steps"),
    camera: $("camera"), video: $("video"), scanBtn: $("scanBtn"), uploadQrBtn: $("uploadQrBtn"), qrFile: $("qrFile"),
    warn: $("msgWarn"), ok: $("msgOk"), err: $("msgErr"), list: $("statusList"),
    backdrop: $("backdrop"), close: $("modalClose"), confirm: $("confirmBtn"),
    fName: $("fName"), fMssv: $("fMssv"), fEvent: $("fEvent"), fPhoto: $("fPhoto"),
    photoErr: $("photoErr"), uploadInner: $("uploadInner"),
  };

  let attend = {};
  let scannedToken = null;
  const session = {};      // { [eventId]: { scanAt } }
  let pending = false;     // đã quét hợp lệ, đang chờ gửi ảnh
  let stream = null;
  let timer = null;
  const uploadDefault = els.uploadInner.innerHTML;

  let registered = [];
  const current = () => Q.byId(els.select.value);
  const nowHM = () => { const n = new Date(); return Q.pad(n.getHours()) + ":" + Q.pad(n.getMinutes()); };
  const shortDate = (ev) => { const d = Q.parseDate(ev.date); return Q.pad(d.getDate()) + "/" + Q.pad(d.getMonth() + 1); };

  /* ---------- Thông báo ---------- */
  function setMsg(type, text) {
    ["warn", "ok", "err"].forEach((k) => { els[k].hidden = true; });
    if (type) { els[type].textContent = text; els[type].hidden = false; }
  }

  /* ---------- Hiển thị ---------- */
  function renderEventStatus() {
    const ev = current();
    if (!ev) {
      els.status.className = "tag status-pill tag-soon";
      els.status.textContent = "Chưa có sự kiện đã đăng ký";
      return;
    }
    const s = Q.statusOf(ev);
    els.status.className = "tag status-pill " + (s === "ongoing" ? "tag-live" : s === "ended" ? "tag-ended" : "tag-soon");
    els.status.textContent = s === "ongoing" ? "Đang diễn ra" : s === "ended" ? "Sự kiện đã kết thúc" : "Sắp diễn ra, chưa đến ngày điểm danh";
  }

  function renderSteps() {
    const done = !!attend[els.select.value];
    const active = done ? 3 : pending ? 2 : 1;
    els.steps.querySelectorAll(".step").forEach((li) => {
      const n = Number(li.dataset.step);
      const isDone = done ? true : n < active;
      li.classList.toggle("is-done", isDone);
      li.classList.toggle("is-active", !isDone && n === active);
    });
  }

  function renderStatusList() {
    const ev = current();
    if (!ev) {
      els.list.innerHTML = '<div><dt>Trạng thái</dt><dd>Bạn chưa đăng ký sự kiện nào để điểm danh.</dd></div>';
      return;
    }
    const a = attend[ev.id];
    const scanAt = a ? a.scanAt : session[ev.id] && session[ev.id].scanAt;
    const rows = [
      ["Thông tin sự kiện", esc(ev.title) + " - " + Q.fmtDMY(Q.parseDate(ev.date)) + ", " + ev.time],
      ["Quét QR", scanAt ? "Đã quét lúc " + scanAt : "Chưa quét"],
      ["Ảnh xác nhận", a ? "Đã gửi" : "Chưa gửi"],
      ["Kết quả", a ? a.result + (a.at ? " (lúc " + a.at + ")" : "") : "Chưa điểm danh"],
    ];
    els.list.innerHTML = rows.map((r) => "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>").join("");
  }

  function renderAll() { renderEventStatus(); renderSteps(); renderStatusList(); }

  /* ---------- Camera ---------- */
  function stopCam() {
    clearInterval(timer); timer = null;
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    els.video.srcObject = null;
    els.camera.classList.remove("is-on");
    els.scanBtn.textContent = "Bắt đầu quét";
  }

  async function startCam() {
    setMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMsg("err", "Trình duyệt này không hỗ trợ camera hoặc trang chưa chạy trên https. Hãy mở bằng Chrome/Safari trên điện thoại, hoặc bấm “Chọn ảnh QR từ máy” để chọn ảnh mã QR có sẵn.");
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      els.video.srcObject = stream;
      await els.video.play();
      els.camera.classList.add("is-on");
      els.scanBtn.textContent = "Dừng quét";
    } catch (e) {
      stopCam();
      setMsg("err", "Không truy cập được camera. Hãy cho phép trình duyệt dùng camera, hoặc liên hệ ban tổ chức để được điểm danh thủ công.");
      return;
    }

    if ("BarcodeDetector" in window) {
      const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      timer = setInterval(async () => {
        try {
          const codes = await detector.detect(els.video);
          if (codes.length) handleScan(codes[0].rawValue);
        } catch (e) { /* bỏ qua khung hình lỗi */ }
      }, 300);
    } else {
      setMsg("warn", "Trình duyệt này chưa hỗ trợ đọc mã QR tự động. Hãy dùng Chrome trên Android, hoặc bấm “Chọn ảnh QR từ máy” để chọn ảnh mã QR có sẵn.");
    }
  }

  els.scanBtn.addEventListener("click", () => (stream ? stopCam() : startCam()));

  /* ---------- Chọn ảnh QR từ máy (dùng khi không có camera / dùng laptop) ---------- */
  // Ưu tiên file jsQR nằm trong dự án (chạy được khi không có Internet), nếu lỗi mới thử CDN.
  const JSQR_URLS = [
    "../../js/vendor/jsQR.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js",
  ];
  let jsqrPromise = null;
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => (window.jsQR ? resolve(window.jsQR) : reject(new Error("jsQR missing")));
      s.onerror = () => { s.remove(); reject(new Error("load " + src)); };
      document.head.appendChild(s);
    });
  }
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    if (!jsqrPromise) {
      jsqrPromise = (async () => {
        for (const url of JSQR_URLS) {
          try { return await loadScript(url); } catch (e) { /* thử nguồn tiếp theo */ }
        }
        jsqrPromise = null;
        throw new Error("load jsQR");
      })();
    }
    return jsqrPromise;
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
      img.src = url;
    });
  }

  // Trả về nội dung mã QR trong ảnh, hoặc null nếu không đọc được
  async function decodeQrFromFile(file) {
    const img = await loadImage(file);
    const w0 = img.naturalWidth, h0 = img.naturalHeight;

    if ("BarcodeDetector" in window) {
      try {
        const codes = await new window.BarcodeDetector({ formats: ["qr_code"] }).detect(img);
        if (codes.length) return codes[0].rawValue;
      } catch (e) { /* chuyển sang jsQR */ }
    }

    const jsQR = await loadJsQR();
    for (const max of [1200, 800, 500, 1800]) {
      const scale = Math.min(1, max / Math.max(w0, h0));
      const w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const res = jsQR(data.data, w, h, { inversionAttempts: "attemptBoth" });
      if (res && res.data) return res.data;
    }
    return null;
  }

  els.uploadQrBtn.addEventListener("click", () => els.qrFile.click());
  els.qrFile.addEventListener("change", async () => {
    const f = els.qrFile.files[0];
    els.qrFile.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) { setMsg("err", "Chỉ nhận file ảnh (JPG, PNG). Hãy chọn lại ảnh mã QR."); return; }
    stopCam();
    setMsg("warn", "Đang đọc mã QR từ ảnh...");
    els.uploadQrBtn.disabled = true;
    try {
      const payload = await decodeQrFromFile(f);
      if (payload == null) { setMsg("err", "Không đọc được mã QR trong ảnh này. Hãy chọn ảnh rõ nét, chứa đủ mã QR."); return; }
      handleScan(payload);
    } catch (e) {
      console.error("Lỗi đọc ảnh QR:", e);
      const msg = String(e && e.message || "");
      setMsg("err", msg.indexOf("jsQR") !== -1
        ? "Không tải được bộ đọc mã QR. Hãy tải lại trang (Ctrl+F5) rồi thử lại."
        : "Không mở được file ảnh này. Hãy chọn ảnh JPG hoặc PNG rồi thử lại.");
    } finally {
      els.uploadQrBtn.disabled = false;
    }
  });

  /* ---------- Kiểm tra mã QR ---------- */
  // Hỗ trợ JSON thật từ backend { e: eventId, t: token }
  function parseQrPayload(payload) {
    const raw = String(payload || "").trim();
    if (raw.startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        if (obj && obj.e != null && obj.t) {
          return { eventId: Number(obj.e), token: String(obj.t).trim() };
        }
      } catch (e) { /* không phải JSON hợp lệ */ }
    }
    return null;
  }

  function validate(payload) {
    const parsed = parseQrPayload(payload);
    if (!parsed || !Number.isInteger(parsed.eventId) || !parsed.token) {
      return { ok: false, msg: "Đây không phải mã QR điểm danh hợp lệ của sự kiện. Hãy quét mã do người quản lý hiển thị." };
    }

    const ev = Q.byId(parsed.eventId);
    if (!ev) return { ok: false, msg: "Không tìm thấy sự kiện của mã QR này." };
    if (!myRegs[ev.id] || myRegs[ev.id] === "cancelled") return { ok: false, msg: "Bạn chưa đăng ký sự kiện “" + ev.title + "” hoặc đã hủy đăng ký nên không thể điểm danh." };

    const sel = current();
    if (!sel || ev.id !== sel.id) return { ok: false, msg: "Mã QR này thuộc sự kiện khác. Hãy chọn đúng sự kiện “" + ev.title + "” hoặc quét đúng mã." };
    if (Q.statusOf(ev) !== "ongoing") return { ok: false, msg: "Hiện chưa đến hoặc đã qua thời gian điểm danh của sự kiện này." };
    if (attend[ev.id]) return { ok: false, msg: "Bạn đã điểm danh sự kiện này" + (attend[ev.id].at ? " lúc " + attend[ev.id].at : "") + " rồi." };
    return { ok: true, ev, token: parsed.token };
  }

  function handleScan(payload) {
    stopCam();
    const r = validate(payload);
    if (!r.ok) { pending = false; scannedToken = null; setMsg("err", r.msg); renderAll(); return; }
    scannedToken = r.token;
    session[r.ev.id] = { scanAt: nowHM() };
    pending = true;
    setMsg("warn", "Đã quét QR hợp lệ. Vui lòng gửi ảnh xác nhận để hoàn tất điểm danh.");
    renderAll();
    openModal();
  }

  /* ---------- Hộp thoại xác nhận ---------- */
  function openModal() {
    els.fName.value = student.name;
    els.fMssv.value = student.mssv;
    els.fEvent.innerHTML = registered.map((e) => '<option value="' + e.id + '">' + esc(e.title) + " - " + e.time + "</option>").join("");
    els.fEvent.value = els.select.value;
    els.fEvent.disabled = true; // sự kiện đã được xác định bởi mã QR vừa quét
    els.fPhoto.value = "";
    els.photoErr.textContent = "";
    els.uploadInner.innerHTML = uploadDefault;
    els.backdrop.classList.add("is-open");
    els.fPhoto.focus();
  }

  function closeModal(cancelled) {
    if (!els.backdrop.classList.contains("is-open")) return;
    els.backdrop.classList.remove("is-open");
    if (cancelled) {
      pending = false;
      setMsg("warn", "Bạn chưa gửi ảnh minh chứng nên chưa được tính là đã điểm danh. Hãy quét lại mã QR để tiếp tục.");
      renderAll();
    }
  }

  els.close.addEventListener("click", () => closeModal(true));
  els.backdrop.addEventListener("click", (e) => { if (e.target === els.backdrop) closeModal(true); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(true); });

  els.fPhoto.addEventListener("change", () => {
    const f = els.fPhoto.files[0];
    els.photoErr.textContent = "";
    if (!f) { els.uploadInner.innerHTML = uploadDefault; return; }
    if (!f.type.startsWith("image/")) {
      els.fPhoto.value = "";
      els.photoErr.textContent = "Chỉ nhận file ảnh (JPG, PNG). Hãy chọn lại.";
      els.uploadInner.innerHTML = uploadDefault;
      return;
    }
    const url = URL.createObjectURL(f);
    els.uploadInner.innerHTML = '<img src="' + url + '" alt="Ảnh minh chứng đã chọn"><br><small>' + esc(f.name) + " (nhấn để đổi ảnh)</small>";
  });

  async function compressEvidencePhoto(file) {
    if (!file || file.size <= 750 * 1024) return file;
    try {
      const img = await loadImage(file);
      const scale = Math.min(1, 1280 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
      return blob ? new File([blob], "evidence.jpg", { type: "image/jpeg" }) : file;
    } catch (e) {
      return file;
    }
  }

  els.confirm.addEventListener("click", async () => {
    const photo = els.fPhoto.files[0];
    if (!photo) { els.photoErr.textContent = "Vui lòng chọn ảnh minh chứng để hoàn tất điểm danh."; return; }
    const ev = current();
    if (!ev || !scannedToken) {
      els.photoErr.textContent = "Phiên quét QR không hợp lệ. Vui lòng quét lại mã QR.";
      return;
    }
    els.confirm.disabled = true;
    try {
      const uploadFile = await compressEvidencePhoto(photo);
      const formData = new FormData();
      formData.append("eventId", String(ev.id));
      formData.append("token", scannedToken);
      formData.append("evidence", uploadFile, uploadFile.name || "evidence.jpg");
      const res = await window.SEMSAuth.api.studentRequest("POST", "/student/attendance/qr-checkin", formData);
      if (!res || !res.ok) {
        els.photoErr.textContent = (res && res.message) || "Không thể điểm danh. Vui lòng thử lại.";
        return;
      }
      const d = res.data || {};
      const dt = d.checkedInAt ? new Date(d.checkedInAt) : new Date();
      const at = Q.pad(dt.getHours()) + ":" + Q.pad(dt.getMinutes());
      const label = String(d.status || "").toUpperCase() === "LATE" ? "Đến muộn" : "Đã điểm danh";
      attend[ev.id] = { scanAt: (session[ev.id] && session[ev.id].scanAt) || at, at, result: label };
      myRegs[ev.id] = "attended";   // đã điểm danh -> chuyển sang "Lịch sử đã tham gia"
      if (Q.syncHistory) Q.syncHistory();   // lấy registrationId thật để có thể đánh giá
      pending = false;
      scannedToken = null;
      closeModal(false);
      setMsg("ok", "Điểm danh thành công lúc " + at + " - Trạng thái: " + label + ". Sự kiện đã chuyển vào mục Sự kiện của tôi > Lịch sử đã tham gia, bạn có thể đánh giá tại đó.");
      renderAll();
    } finally {
      els.confirm.disabled = false;
    }
  });

  async function initCheckin() {
    await Q.eventsReady;
    try {
      const res = await window.SEMSAuth.api.studentRequest("GET", "/student/attendance");
      if (res && res.ok && Array.isArray(res.data)) {
        res.data.forEach((item) => {
          const st = String(item.status || "").toUpperCase();
          if (st !== "PRESENT" && st !== "LATE") return;
          const dt = item.checkedInAt ? new Date(item.checkedInAt) : null;
          const at = dt && !Number.isNaN(dt.getTime()) ? Q.pad(dt.getHours()) + ":" + Q.pad(dt.getMinutes()) : "";
          attend[item.eventId] = { scanAt: at, at, result: st === "LATE" ? "Đến muộn" : "Đã điểm danh" };
        });
      }
    } catch (e) { /* bỏ qua nếu chưa tải được */ }

    // Gồm cả sự kiện đã điểm danh nhưng chưa kết thúc, để vẫn thấy trạng thái "Đã điểm danh"
    registered = events.filter((e) => myRegs[e.id] === "registered" || (myRegs[e.id] === "attended" && Q.statusOf(e) !== "ended")).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    els.select.innerHTML = registered.length
      ? registered.map((e) => '<option value="' + e.id + '">' + esc(e.title) + " - " + shortDate(e) + ", " + e.time + "</option>").join("")
      : '<option value="">Chưa có sự kiện đã đăng ký</option>';
    const live = registered.find((e) => Q.statusOf(e) === "ongoing");
    if (live) els.select.value = live.id;
    renderAll();
  }

  els.select.addEventListener("change", () => { stopCam(); pending = false; scannedToken = null; setMsg(null); renderAll(); });

  const demoBox = document.querySelector(".demo");
  if (demoBox) {
    demoBox.hidden = true;
  }

  initCheckin();
})();
