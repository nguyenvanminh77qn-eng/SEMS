document.addEventListener('DOMContentLoaded', () => {
  const dashboardEvents = document.getElementById('dashboardEvents');
  const upcomingList = document.getElementById('upcomingList');
  const now = new Date();
  let chart = null;

  // CSS cho riêng phần danh sách, không cần sửa file .css
  const style = document.createElement('style');
  style.textContent = `
    #dashboardEvents .ov-item{display:flex;align-items:center;gap:20px;padding:16px;margin-bottom:16px;
      border:1px solid #e5e7eb;border-radius:12px;background:#f9fafb;color:inherit;text-decoration:none;cursor:pointer}
    #dashboardEvents .ov-item:hover{border-color:#1E70EB;box-shadow:0 4px 14px rgba(30,112,235,.12)}
    #dashboardEvents .ov-thumb{width:160px;height:90px;object-fit:cover;border-radius:6px;flex:none}
    #dashboardEvents .ov-info{flex:1;min-width:0}
    #dashboardEvents .ov-info h3{margin:0 0 6px}
    #dashboardEvents .ov-info p{margin:4px 0;color:#6b7280}
    #dashboardEvents .ov-bar{height:8px;margin-top:10px;border-radius:8px;background:#e5e7eb;overflow:hidden}
    #dashboardEvents .ov-bar i{display:block;height:100%;background:#10b981}
    #dashboardEvents .ov-badge{flex:none;padding:6px 14px;border-radius:999px;font-weight:600;white-space:nowrap}
    #dashboardEvents .live{background:#dcfce7;color:#15803d}
    #dashboardEvents .soon{background:#dbeafe;color:#1d4ed8}
    #dashboardEvents .done{background:#f3f4f6;color:#4b5563}
    #dashboardEvents .cancel{background:#fee2e2;color:#b91c1c}
    #upcomingList a{display:block;color:inherit;text-decoration:none}
    #upcomingList small{display:block;color:#6b7280}
    @media (max-width:700px){#dashboardEvents .ov-item{flex-direction:column;align-items:stretch}
      #dashboardEvents .ov-thumb{width:100%;height:140px}}
  `;
  document.head.appendChild(style);

  const FALLBACK_IMAGE = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#DBEAFE"/>' +
    '<polygon points="30,160 120,80 180,125 230,95 290,160" fill="#93C5FD"/><circle cx="60" cy="45" r="20" fill="#93C5FD"/></svg>');

  const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function eventStatus(event) {
    if (event.status === 'CANCELLED') return 'Đã hủy';
    const start = new Date(event.event_start);
    const end = new Date(event.event_end);
    if (now > end) return 'Đã kết thúc';
    return now >= start ? 'Đang diễn ra' : 'Sắp diễn ra';
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  // Bấm vào sự kiện sẽ sang trang Quản lý sự kiện
  function eventLink(event) {
    const id = event.id ?? event.event_id ?? event.eventId;
    return id == null ? 'events.html' : `events.html?open=${encodeURIComponent(id)}`;
  }

  function renderEvent(event) {
    const status = eventStatus(event);
    const color = { 'Đang diễn ra': 'live', 'Sắp diễn ra': 'soon', 'Đã hủy': 'cancel' }[status] || 'done';
    const registered = Number(event.registrations || 0);
    const capacity = Number(event.max_participants || 0);
    const percent = capacity ? Math.min(100, Math.round(registered / capacity * 100)) : 0;
    return `
      <a class="ov-item" href="${eventLink(event)}">
        <img class="ov-thumb" src="${esc(event.coverData || event.cover_data || FALLBACK_IMAGE)}" alt="">
        <div class="ov-info">
          <h3>${esc(event.name)}</h3>
          <p>🕒 ${formatDate(event.event_start)} – ${formatDate(event.event_end)}</p>
          <p>📍 ${esc(event.location || 'Chưa cập nhật địa điểm')}</p>
          <p>🏢 ${esc(event.organizer || 'Chưa phân đơn vị')}</p>
          <p>👥 Đã đăng ký <b>${registered}</b>${capacity ? ` / ${capacity}` : ''} người</p>
          <div class="ov-bar"><i style="width:${percent}%"></i></div>
        </div>
        <span class="ov-badge ${color}">${status}</span>
      </a>`;
  }

  // Phần đang chạy backend: giữ nguyên luồng
  function render(data) {
    const events = data.events || [];
    document.getElementById('overviewStudentCount').textContent = String(data.students || 0);
    document.getElementById('overviewEventCount').textContent = String(data.eventsCount || 0);
    document.getElementById('overviewUnitCount').textContent = String(data.unitsCount || 0);

    dashboardEvents.innerHTML = events.slice(0, 4).map(renderEvent).join('')
      || '<div class="ev-empty">Chưa có sự kiện trong database.</div>';

    const upcoming = events.filter(event => eventStatus(event) === 'Sắp diễn ra')
      .sort((a, b) => new Date(a.event_start) - new Date(b.event_start));
    document.getElementById('upcomingCount').textContent = String(upcoming.length).padStart(2, '0');
    upcomingList.innerHTML = upcoming.slice(0, 5).map(event =>
      `<li><a href="${eventLink(event)}">${esc(event.name)}<small>${formatDate(event.event_start)}</small></a></li>`
    ).join('') || '<li>Chưa có sự kiện sắp diễn ra</li>';
  }

  // Biểu đồ điểm danh: dùng dữ liệu giống stats-students.js
  function renderAttendance(events) {
    const started = events.filter(event => new Date(event.event_start) <= now);
    const registrations = started.reduce((sum, event) => sum + Number(event.registrations || 0), 0);
    const present = started.reduce((sum, event) => sum + Number(event.attended || 0), 0);
    const absent = Math.max(0, registrations - present);
    const canvas = document.getElementById('attendanceChart');
    if (!canvas) return;

    if (!present && !absent) {
      showChartMessage(canvas, 'Chưa có dữ liệu điểm danh.');
      return;
    }
    if (!window.Chart) {
      showChartMessage(canvas, `Đi: ${present}, vắng: ${absent} (chưa nạp được Chart.js).`);
      return;
    }
    chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Số lượng đi', 'Số lượng vắng'],
        datasets: [{
          data: [present, absent],
          backgroundColor: ['#1E70EB', '#9CA3AF'],
          borderColor: '#ffffff',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '55%',
        plugins: { legend: { display: false } }
      }
    });
  }

  function showChartMessage(canvas, text) {
    const message = document.createElement('p');
    message.className = 'ev-page-sub';
    message.textContent = text;
    canvas.style.display = 'none';
    canvas.parentNode.insertBefore(message, canvas);
  }

  // Nút "Xem tất cả"
  document.querySelectorAll('main button, main a').forEach(el => {
    if (el.textContent.trim() === 'Xem tất cả') {
      el.addEventListener('click', event => {
        event.preventDefault();
        window.location.href = 'events.html';
      });
    }
  });

  document.getElementById('todayLabel').textContent = now.toLocaleDateString('vi-VN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  });

  Promise.all([
    window.SEMSAuth.api.getAdminAnalytics('overview'),
    window.SEMSAuth.api.adminRequest('GET', '/admin/events')
  ]).then(([result, eventResult]) => {
    if (!result.ok) {
      window.SEMSAuth.toast('error', result.message);
      render({ events: [] });
      return;
    }
    const covers = new Map((eventResult.ok ? eventResult.data || [] : [])
      .map(item => [String(item.id), item.coverData]));
    (result.data.events || []).forEach(event => {
      const id = event.id ?? event.event_id ?? event.eventId;
      event.coverData = covers.get(String(id)) || event.coverData;
    });
    render(result.data);
  });

  window.SEMSAuth.api.getAdminAnalytics('students', now.getFullYear()).then(result => {
    if (!result.ok) {
      window.SEMSAuth.toast('error', result.message);
      renderAttendance([]);
      return;
    }
    renderAttendance(result.data.events || []);
  });
});