document.addEventListener('DOMContentLoaded', () => {
  const yearSelect = document.getElementById('clubYearSelect');
  const semesterSelect = document.getElementById('clubSemesterSelect');
  const monthSelect = document.getElementById('clubMonthSelect');
  const tbody = document.getElementById('clubsRankingTableBody');
  const showMore = document.getElementById('btnShowMore');
  let events = [];
  let currentRanked = [];
  let visibleCount = 5;
  const currentYear = new Date().getFullYear();
  Array.from({ length: 5 }, (_, offset) => currentYear - offset)
    .forEach(year => yearSelect.add(new Option(String(year), String(year))));

  function filteredEvents() {
    const semester = semesterSelect.value;
    const month = Number(monthSelect.value);
    return events.filter(event => {
      const eventMonth = new Date(event.event_start).getMonth() + 1;
      return Number.isInteger(eventMonth) &&
        (!month || eventMonth === month) &&
        (!semester || (semester === '1' ? eventMonth <= 6 : eventMonth > 6));
    });
  }

  function rankedUnits() {
    const grouped = new Map();
    filteredEvents().forEach(event => {
      const name = event.organizer || 'Chưa phân đơn vị';
      if (!grouped.has(name)) {
        grouped.set(name, { name, events: [], registrations: 0, attended: 0 });
      }
      const unit = grouped.get(name);
      unit.events.push(event);
      unit.registrations += Number(event.registrations || 0);
      unit.attended += Number(event.attended || 0);
    });

    const units = Array.from(grouped.values());
    const maxAttended = Math.max(0, ...units.map(unit => unit.attended));
    units.forEach(unit => {
      unit.rate = unit.registrations ? unit.attended / unit.registrations * 100 : 0;
      const attendanceScore = maxAttended ? unit.attended / maxAttended : 0;
      unit.rankingScore = Math.sqrt(attendanceScore * unit.rate / 100);
    });
    return units.sort((left, right) =>
      right.rankingScore - left.rankingScore ||
      right.attended - left.attended ||
      right.rate - left.rate ||
      left.name.localeCompare(right.name, 'vi')
    );
  }

  function render() {
    currentRanked = rankedUnits();
    const attended = currentRanked.reduce((sum, unit) => sum + unit.attended, 0);
    document.getElementById('kpiClubsCount').textContent = String(currentRanked.length);
    document.getElementById('kpiClubsEvents').textContent =
      String(currentRanked.reduce((sum, unit) => sum + unit.events.length, 0));
    document.getElementById('kpiClubsStudents').textContent = String(attended);

    const topFive = currentRanked.slice(0, 5);
    SEMSCharts.renderDualHorizontalBarChart('clubsParticipationChart', {
      data: topFive.map(unit => ({
        label: unit.name,
        participants: unit.attended,
        rate: unit.rate
      })),
      maxParticipants: Math.max(1, ...topFive.map(unit => unit.attended))
    });

    renderRanking();
  }

  function renderRanking() {
    tbody.replaceChildren();
    currentRanked.slice(0, visibleCount).forEach((unit, index) => {
      const row = document.createElement('tr');
      [
        index + 1,
        unit.name,
        unit.events.length,
        unit.registrations,
        unit.attended,
        `${unit.rate.toFixed(1)}%`
      ].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      const actionCell = document.createElement('td');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'table-link';
      button.textContent = 'Xem chi tiết';
      button.addEventListener('click', () => openUnitDetail(unit));
      actionCell.appendChild(button);
      row.appendChild(actionCell);
      tbody.appendChild(row);
    });

    if (!currentRanked.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 7;
      cell.textContent = 'Chưa có dữ liệu đơn vị/CLB trong khoảng thời gian này.';
      cell.style.textAlign = 'center';
      row.appendChild(cell);
      tbody.appendChild(row);
    }
    showMore.disabled = visibleCount >= currentRanked.length;
    showMore.textContent = visibleCount < currentRanked.length ? 'Xem thêm'
      : `Đã hiển thị tất cả (${currentRanked.length}/${currentRanked.length})`;
  }

  function openUnitDetail(unit) {
    document.getElementById('clubDetailTitle').textContent =
      `${unit.name} - ${unit.events.length} sự kiện`;
    document.getElementById('clubDetailSummary').textContent =
      `Tổng kết: ${unit.registrations} lượt đăng ký, ${unit.attended} lượt tham gia, tỷ lệ tham gia ${unit.rate.toFixed(1)}%.`;
    const detailBody = document.getElementById('clubDetailEventsTableBody');
    detailBody.replaceChildren();
    unit.events.forEach(event => {
      const registrations = Number(event.registrations || 0);
      const attended = Number(event.attended || 0);
      const rate = registrations ? attended / registrations * 100 : 0;
      const row = document.createElement('tr');
      [
        event.name,
        new Date(event.event_start).toLocaleDateString('vi-VN'),
        registrations,
        attended,
        `${rate.toFixed(1)}%`
      ].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      detailBody.appendChild(row);
    });
    openModal('modalClubDetail');
  }

  function load() {
    window.SEMSAuth.api.getAdminAnalytics('units', Number(yearSelect.value)).then(result => {
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message);
        events = [];
      } else {
        events = result.data.events || [];
      }
      visibleCount = 5;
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
  [semesterSelect, monthSelect].forEach(select => select.addEventListener('change', render));
  yearSelect.addEventListener('change', load);
  showMore.addEventListener('click', () => {
    visibleCount += 5;
    renderRanking();
  });
  load();
});
