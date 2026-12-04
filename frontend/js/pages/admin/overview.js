document.addEventListener('DOMContentLoaded', () => {
  const dashboardEvents = document.getElementById('dashboardEvents');
  const upcomingList = document.getElementById('upcomingList');
  const now = new Date();
  let chart = null;

  function eventStatus(event) {
    if (event.status === 'CANCELLED') return 'Đã hủy';
    const start = new Date(event.event_start);
    const end = new Date(event.event_end);
    if (now > end) return 'Đã kết thúc';
    return now >= start ? 'Đang diễn ra' : 'Sắp diễn ra';
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('vi-VN');
  }

  function renderEvent(event) {
    const item = document.createElement('article');
    item.className = 'dash-event';
    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = event.name;
    const lines = [
      `${formatDate(event.event_start)} – ${formatDate(event.event_end)}`,
      event.location || 'Chưa cập nhật địa điểm',
      event.organizer || 'Chưa phân đơn vị',
      `Đăng ký: ${event.registrations || 0}${event.max_participants ? ` / ${event.max_participants}` : ''}`
    ];
    details.appendChild(title);
    lines.forEach(text => {
      const line = document.createElement('p');
      line.className = 'ev-page-sub';
      line.textContent = text;
      details.appendChild(line);
    });
    const badge = document.createElement('span');
    const status = eventStatus(event);
    badge.className = `ev-status ${status === 'Đang diễn ra' ? 'live' : status === 'Sắp diễn ra' ? 'soon' : status === 'Đã hủy' ? 'cancel' : 'done'}`;
    badge.textContent = status;
    item.append(details, badge);
    return item;
  }

  function render(data) {
    const events = data.events || [];
    document.getElementById('overviewStudentCount').textContent = String(data.students || 0);
    document.getElementById('overviewEventCount').textContent = String(data.eventsCount || 0);
    document.getElementById('overviewUnitCount').textContent = String(data.unitsCount || 0);

    dashboardEvents.replaceChildren();
    events.slice(0, 4).forEach(event => dashboardEvents.appendChild(renderEvent(event)));
    if (!events.length) {
      const empty = document.createElement('div');
      empty.className = 'ev-empty';
      empty.textContent = 'Chưa có sự kiện trong database.';
      dashboardEvents.appendChild(empty);
    }

    const upcoming = events.filter(event => eventStatus(event) === 'Sắp diễn ra')
      .sort((a, b) => new Date(a.event_start) - new Date(b.event_start));
    document.getElementById('upcomingCount').textContent = String(upcoming.length).padStart(2, '0');
    upcomingList.replaceChildren();
    upcoming.slice(0, 5).forEach(event => {
      const item = document.createElement('li');
      const content = document.createElement('div');
      content.textContent = event.name;
      const date = document.createElement('small');
      date.textContent = formatDate(event.event_start);
      content.appendChild(date);
      item.appendChild(content);
      upcomingList.appendChild(item);
    });
    if (!upcoming.length) {
      const empty = document.createElement('li');
      empty.textContent = 'Chưa có sự kiện sắp diễn ra';
      upcomingList.appendChild(empty);
    }

    const present = events.reduce((sum, event) => sum + Number(event.attended || 0), 0);
    const absent = events.reduce((sum, event) => sum + Number(event.absent || 0), 0);
    if (window.Chart) {
      if (!chart) {
        chart = new Chart(document.getElementById('attendanceChart'), {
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
      } else {
        chart.data.datasets[0].data = [present, absent];
        chart.update();
      }
    }
  }

  document.getElementById('todayLabel').textContent = now.toLocaleDateString('vi-VN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  });
  window.SEMSAuth.api.getAdminAnalytics('overview').then(result => {
    if (!result.ok) {
      window.SEMSAuth.toast('error', result.message);
      render({ events: [] });
      return;
    }
    render(result.data);
  });
});
