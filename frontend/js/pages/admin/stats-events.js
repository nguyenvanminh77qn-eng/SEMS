document.addEventListener('DOMContentLoaded', () => {
  const yearSelect = document.getElementById('eventYearSelect');
  const semesterSelect = document.getElementById('eventSemesterSelect');
  const monthSelect = document.getElementById('eventMonthSelect');
  const totalKpi = document.getElementById('kpiTotalEvents');
  const pastKpi = document.getElementById('kpiPastEvents');
  const upcomingKpi = document.getElementById('kpiUpcomingEvents');
  const tbody = document.getElementById('eventsMonthlyTableBody');
  const monthNames = Array.from({ length: 12 }, (_, index) => `Tháng ${index + 1}`);
  let report = { monthly: [], events: [] };
  const currentYear = new Date().getFullYear();
  Array.from({ length: 5 }, (_, offset) => currentYear - offset)
    .forEach(year => yearSelect.add(new Option(String(year), String(year))));

  function showEmptyRow(message) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 6;
    cell.textContent = message;
    cell.style.textAlign = 'center';
    row.appendChild(cell);
    tbody.replaceChildren(row);
  }

  function getEventStatusLabel(event) {
    if (String(event.status || '').toUpperCase() === 'CANCELLED') {
      return { label: 'Đã hủy', className: 'event-status-cancelled' };
    }
    const now = Date.now();
    const start = new Date(event.event_start).getTime();
    const end = new Date(event.event_end).getTime();
    if (Number.isFinite(end) && end < now) {
      return { label: 'Đã diễn ra', className: 'event-status-past' };
    }
    if (Number.isFinite(start) && start > now) {
      return { label: 'Sắp diễn ra', className: 'event-status-upcoming' };
    }
    return { label: 'Đang diễn ra', className: 'event-status-ongoing' };
  }

  function render() {
    const semester = semesterSelect.value;
    const monthValue = monthSelect.value;
    const allMonths = monthNames.map((name, index) => {
      const source = report.monthly.find(item => Number(item.month) === index + 1) || {};
      return {
        month: index + 1,
        total: Number(source.total || 0),
        past: Number(source.past || 0),
        upcoming: Number(source.upcoming || 0),
        cancelled: Number(source.cancelled || 0)
      };
    });
    const monthly = allMonths.filter(item => {
      const inSemester = !semester || (semester === '1' ? item.month <= 6 : item.month > 6);
      const selectedMonth = monthNames.indexOf(monthValue) + 1;
      return item.total > 0 && inSemester && (!monthValue || item.month === selectedMonth);
    });

    totalKpi.textContent = monthly.reduce((sum, item) => sum + item.total, 0);
    pastKpi.textContent = monthly.reduce((sum, item) => sum + item.past, 0);
    upcomingKpi.textContent = monthly.reduce((sum, item) => sum + item.upcoming, 0);
    SEMSCharts.renderMonthlyBarChart('eventsMonthlyChart', {
      data: allMonths.map(item => ({ label: monthNames[item.month - 1].replace('Tháng ', 'T'), value: item.total })),
      yMax: Math.max(10, ...allMonths.map(item => item.total)),
      yStep: Math.max(1, Math.ceil(Math.max(10, ...allMonths.map(item => item.total)) / 4)),
      height: 280
    });
    tbody.replaceChildren();

    monthly.forEach(item => {
      const row = document.createElement('tr');
      [monthNames[item.month - 1], item.total, item.past, item.upcoming, item.cancelled].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value);
        row.appendChild(cell);
      });
      const detailCell = document.createElement('td');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'table-link';
      button.textContent = 'Xem chi tiết';
      button.addEventListener('click', () => openMonthDetail(item.month));
      detailCell.appendChild(button);
      row.appendChild(detailCell);
      tbody.appendChild(row);
    });

    if (!monthly.length) showEmptyRow('Chưa có sự kiện phù hợp trong database.');
  }

  function openMonthDetail(month) {
    const items = report.events.filter(event => {
      const date = new Date(event.event_start);
      return date.getMonth() + 1 === month;
    });
    document.getElementById('monthDetailModalTitle').textContent =
      `${monthNames[month - 1]} · ${items.length} sự kiện`;
    const modalBody = document.getElementById('monthEventsTableBody');
    modalBody.replaceChildren();
    items.forEach(event => {
      const row = document.createElement('tr');
      const values = [
        event.name,
        event.organizer,
        new Date(event.event_start).toLocaleDateString('vi-VN'),
        event.registrations
      ];
      values.forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      const status = getEventStatusLabel(event);
      const statusCell = document.createElement('td');
      statusCell.textContent = status.label;
      statusCell.className = `event-status ${status.className}`;
      row.appendChild(statusCell);
      modalBody.appendChild(row);
    });
    if (!items.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 5;
      cell.textContent = 'Chưa có sự kiện trong tháng này.';
      row.appendChild(cell);
      modalBody.appendChild(row);
    }
    openModal('modalMonthDetail');
  }

  function load() {
    const year = Number(yearSelect.value);
    window.SEMSAuth.api.getAdminAnalytics('events', year).then(result => {
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message);
        report = { monthly: [], events: [] };
      } else {
        report = result.data;
      }
      render();
    });
  }

  document.getElementById('btnFilterSubmit').addEventListener('click', render);
  document.getElementById('btnResetFilter').addEventListener('click', () => {
    yearSelect.value = String(currentYear);
    semesterSelect.value = '';
    monthSelect.value = '';
    load();
  });
  [yearSelect, semesterSelect, monthSelect].forEach(select =>
    select.addEventListener('change', select === yearSelect ? load : render)
  );
  load();
});
