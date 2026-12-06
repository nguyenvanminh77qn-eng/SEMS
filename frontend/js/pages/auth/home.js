// SEMS – Trang chủ: sự kiện nổi bật (lọc/tìm kiếm), sự kiện tiếp theo, tin tức mới, số liệu thống kê.
(function () {
  'use strict';
  var D = window.SEMSData, U = window.SEMSUI, esc = U.esc;
  var $ = function (id) { return document.getElementById(id); };
  var MAX_EVENTS = 4, MAX_NEWS = 4;
  var eventsLoading = true, eventsLoadError = false;

  D.events = [];

  var ICON_CAL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  var ICON_PIN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';

  function eventHref(ev) { return '../student/event-detail.html?id=' + ev.id; }

  /* ---------- Sự kiện nổi bật ---------- */
  function phaseOf(ev) {
    if (ev.eventStart && ev.eventEnd) {
      var now = Date.now(), s = new Date(ev.eventStart).getTime(), e = new Date(ev.eventEnd).getTime();
      if (Number.isFinite(s) && Number.isFinite(e)) {
        if (now > e) return 'ended';
        if (now >= s) return 'live';
        return 'upcoming';
      }
    }
    return D.phase(ev);
  }
  function statusOf(ev) {
    var ph = phaseOf(ev);
    if (ph === 'ended') return { text: 'Đã kết thúc', cls: 'ended' };
    if (ph === 'live') return { text: 'Đang diễn ra', cls: 'live' };
    if (ev.seats <= 15) return { text: 'Sắp hết chỗ', cls: 'soon' };
    return { text: 'Đang mở đăng ký', cls: 'open' };
  }
  function eventCard(ev) {
    var st = statusOf(ev), d = D.parse(ev.date), img = ev.image || '';
    return '<article class="event">' +
      '<div class="thumb' + (img ? ' has-img' : '') + '" role="img" aria-label="Sự kiện">' +
        (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
        '<span class="chip">Sự kiện</span>' +
        '<span class="dbadge"><b>' + d.getDate() + '</b>Thg ' + (d.getMonth() + 1) + '</span>' +
      '</div>' +
      '<h3>' + esc(ev.title) + '</h3>' +
      '<p class="row">' + ICON_CAL + '<span>' + esc(D.weekday(ev.date)) + ', ' + D.fmt(ev.date) + ' · ' + esc(ev.time) + '</span></p>' +
      '<p class="row">' + ICON_PIN + '<span>' + esc(ev.place) + '</span></p>' +
      (ev.organizerUnit ? '<p class="row fac"><span>' + esc(ev.organizerUnit) + '</span></p>' : '') +
      '<p class="row st"><span class="badge ' + st.cls + '">' + esc(st.text) + '</span></p>' +
      '<div class="act"><a class="btn sm" href="' + esc(eventHref(ev)) + '">Xem chi tiết</a></div>' +
    '</article>';
  }

  function matches(ev, f) {
    var ph = phaseOf(ev);
    if (f.time === 'upcoming' && ph === 'ended') return false;   // "sắp diễn ra" gồm cả sự kiện hôm nay
    if (f.time === 'live' && ph !== 'live') return false;
    if (f.time === 'ended' && ph !== 'ended') return false;
    if (f.q && U.fold([ev.title, ev.place, ev.organizerUnit || ''].join(' ')).indexOf(f.q) === -1) return false;
    return true;
  }
  // Sự kiện chưa qua xếp theo ngày gần nhất, sự kiện đã qua xếp mới nhất trước
  function order(a, b) {
    var ea = phaseOf(a) === 'ended', eb = phaseOf(b) === 'ended';
    if (ea !== eb) return ea ? 1 : -1;
    var diff = D.daysFrom(a.date) - D.daysFrom(b.date);
    return ea ? -diff : diff;
  }

  function renderEvents() {
    var f = { time: $('fTime').value, q: U.fold($('q').value) };
    var list = D.events.filter(function (ev) { return matches(ev, f); }).sort(order);
    $('events').innerHTML = eventsLoading
      ? '<p class="empty">Đang tải sự kiện...</p>'
      : eventsLoadError
        ? '<p class="empty">Không tải được sự kiện từ máy chủ. Vui lòng tải lại trang để thử lại.</p>'
        : list.length
          ? list.slice(0, MAX_EVENTS).map(eventCard).join('')
          : '<p class="empty">Không có sự kiện nào phù hợp với bộ lọc hiện tại. Hãy thử đổi từ khóa hoặc chọn “Tất cả”.</p>';
    $('evCount').textContent = list.length ? 'Hiển thị ' + Math.min(list.length, MAX_EVENTS) + '/' + list.length + ' sự kiện phù hợp' : '';
  }

  $('fTime').addEventListener('change', renderEvents);
  $('q').addEventListener('input', renderEvents);
  $('heroSearch').addEventListener('submit', function (e) {
    e.preventDefault();
    renderEvents();
    $('su-kien').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function mapApiEvent(item) {
    var eventStart = String(item.eventStart || '');
    var eventId = Number(item.id);
    var capacity = item.capacity == null ? null : Number(item.capacity);
    var registered = Number(item.registered);
    if (!Number.isInteger(eventId) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(eventStart) ||
        (capacity !== null && (!Number.isFinite(capacity) || capacity < 0)) ||
        !Number.isFinite(registered) || registered < 0) {
      throw new Error('Dữ liệu sự kiện từ máy chủ không hợp lệ.');
    }

    return {
      id: eventId,
      title: item.name || 'Sự kiện',
      date: eventStart.slice(0, 10),
      time: eventStart.slice(11, 16),
      place: item.location || 'Chưa cập nhật địa điểm',
      organizerUnit: item.organizerUnit || '',
      image: item.coverData || '',
      eventStart: eventStart,
      eventEnd: String(item.eventEnd || ''),
      seats: capacity === null ? Number.MAX_SAFE_INTEGER : Math.max(0, capacity - registered)
    };
  }

  function loadEvents() {
    var api = window.SEMSAuth && window.SEMSAuth.api;
    if (!api || typeof api.publicRequest !== 'function') {
      eventsLoading = false;
      eventsLoadError = true;
      renderEvents();
      console.error('Không tìm thấy API tải sự kiện công khai.');
      return;
    }

    api.publicRequest('GET', '/public/events').then(function (result) {
      if (!result.ok || !Array.isArray(result.data)) {
        throw new Error(result.message || 'Không tải được danh sách sự kiện.');
      }
      D.events = result.data.map(mapApiEvent);
      eventsLoadError = false;
    }).catch(function (error) {
      D.events = [];
      eventsLoadError = true;
      console.error('Không thể tải sự kiện từ Backend:', error);
    }).then(function () {
      eventsLoading = false;
      renderEvents();
      renderSpotlight();
    });
  }

  /* ---------- Sự kiện tiếp theo (khung bên phải banner) ---------- */
  function renderSpotlight() {
    var next = D.events.filter(function (ev) { return phaseOf(ev) !== 'ended'; }).sort(order)[0];
    var box = $('spotlight');
    if (!next) { box.hidden = true; return; }
    box.hidden = false;
    var st = statusOf(next);
    box.innerHTML =
      '<span class="spot-label">Sự kiện tiếp theo</span>' +
      '<h2>' + esc(next.title) + '</h2>' +
      '<p class="row">' + ICON_CAL + '<span>' + esc(D.weekday(next.date)) + ', ' + D.fmt(next.date) + ' · ' + esc(next.time) + '</span></p>' +
      '<p class="row">' + ICON_PIN + '<span>' + esc(next.place) + '</span></p>' +
      '<p class="spot-meta"><span class="count">' + esc(D.countdown(next)) + '</span><span class="badge ' + st.cls + '">' + esc(st.text) + '</span></p>' +
      '<a class="btn sm" href="' + esc(eventHref(next)) + '">Xem chi tiết</a>';
  }

  /* ---------- Tin tức & thông báo mới ---------- */
  // Ảnh bìa theo chuyên mục (dùng chung bộ ảnh của trang Tin tức)
  var NEWS_IMG = { 'Học vụ': 'n1', 'Học bổng': 'n2', 'Điểm danh': 'n3', 'Sự kiện': 'n4', 'Điểm rèn luyện': 'n9', 'Tin nhà trường': 'n6' };
  function newsCard(n, href) {
      return '<article class="item">' +
        '<div class="nthumb ' + U.catClass(n.cat) + '" aria-hidden="true"><span>' + esc(n.cat) + '</span>' +
          (NEWS_IMG[n.cat] ? '<img src="../../images/news/' + NEWS_IMG[n.cat] + '.svg" alt="" loading="lazy" onerror="this.remove()">' : '') + '</div>' +
        '<div><h3>' + esc(n.title) + '</h3><p>' + D.fmt(n.date) + ' · ' + esc(n.unit) + '</p>' +
        '<a href="' + href + '">Xem chi tiết</a></div>' +
      '</article>';
  }
  // Tin tức: tải từ GET /api/v1/public/news
  function loadNews() {
    var api = window.SEMSAuth && window.SEMSAuth.api;
    if (!api || typeof api.publicRequest !== 'function') {
      $('homeNews').innerHTML = '<p class="empty">Không thể tải tin tức.</p>';
      return;
    }
    $('homeNews').innerHTML = '<p class="empty">Đang tải tin tức...</p>';
    api.publicRequest('GET', '/public/news').then(function (result) {
      if (!result.ok || !Array.isArray(result.data)) {
        $('homeNews').innerHTML = '<p class="empty">Không tải được tin tức từ máy chủ.</p>';
        return;
      }
      var list = result.data.slice(0, MAX_NEWS).map(function (item) {
        return {
          id: 'api-' + item.id,
          cat: 'Tin nhà trường',
          date: item.createdAt ? String(item.createdAt).slice(0, 10) : '',
          unit: item.author || 'Ban quản trị',
          title: item.title || 'Tin tức'
        };
      });
      $('homeNews').innerHTML = list.length
        ? list.map(function (n) { return newsCard(n, '../student/news-detail.html?id=' + encodeURIComponent(n.id)); }).join('')
        : '<p class="empty">Chưa có tin tức nào.</p>';
    }).catch(function () {
      $('homeNews').innerHTML = '<p class="empty">Không tải được tin tức từ máy chủ.</p>';
    });
  }

  // Thông báo: tải từ /student/notifications nếu đang đăng nhập sinh viên; nếu là khách thì nhắc đăng nhập
  function loadNotices() {
    var auth = window.SEMSAuth;
    var user = auth && auth.currentUser ? auth.currentUser() : null;
    if (!user || user.role !== 'student' || !auth.api || typeof auth.api.studentRequest !== 'function') {
      $('homeNotices').innerHTML = '<p class="empty">Đăng nhập bằng tài khoản sinh viên để xem thông báo cá nhân mới nhất.</p>';
      return;
    }
    var CAT = { ADMIN_NOTICE: 'Thông báo', EVENT: 'Sự kiện', ATTENDANCE: 'Điểm danh', TRAINING_SCORE: 'Điểm rèn luyện' };
    $('homeNotices').innerHTML = '<p class="empty">Đang tải thông báo...</p>';
    auth.api.studentRequest('GET', '/student/notifications').then(function (result) {
      var items = result && result.ok && result.data && Array.isArray(result.data.items) ? result.data.items : [];
      var list = items.slice(0, MAX_NEWS).map(function (item) {
        return {
          id: item.id,
          cat: CAT[item.type] || 'Thông báo',
          date: item.createdAt ? String(item.createdAt).slice(0, 10) : '',
          unit: item.sender || 'Quản trị hệ thống',
          title: item.title || ''
        };
      });
      $('homeNotices').innerHTML = list.length
        ? list.map(function (n) { return newsCard(n, '../student/notification-detail.html?id=' + encodeURIComponent(n.id)); }).join('')
        : '<p class="empty">Bạn chưa có thông báo nào.</p>';
    }).catch(function () {
      $('homeNotices').innerHTML = '<p class="empty">Không tải được thông báo từ máy chủ.</p>';
    });
  }

  function loadStats() {
    var api = window.SEMSAuth && window.SEMSAuth.api;
    if (!api || typeof api.publicRequest !== 'function') {
      countUp();
      return;
    }
    api.publicRequest('GET', '/public/events/stats').then(function (result) {
      if (result.ok && result.data) {
        var d = result.data;
        var map = {
          statEvents: d.eventsCount,
          statStudents: d.studentsCount,
          statUnits: d.unitsCount,
          statRegistrations: d.registrationsCount
        };
        Object.keys(map).forEach(function (id) {
          var el = $(id);
          if (!el || map[id] == null) return;
          var val = Number(map[id]) || 0;
          el.dataset.count = String(val);
          el.textContent = String(val);
        });
      }
      countUp();
    }).catch(countUp);
  }

  /* ---------- Số liệu thống kê: đếm tăng dần khi cuộn tới ---------- */
  function countUp() {
    var nums = document.querySelectorAll('.stat b[data-count]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function run(el) {
      var end = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = null;
      if (reduce) { el.textContent = end + suffix; return; }
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / 1000, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) { nums.forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ''); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { io.observe(el); });
  }

  renderEvents();
  renderSpotlight();
  loadNews();
  loadNotices();
  loadStats();
  loadEvents();
})();
