document.addEventListener('DOMContentLoaded', () => {
  const yearSelect = document.getElementById('regYearSelect');
  const semesterSelect = document.getElementById('regSemesterSelect');
  const monthSelect = document.getElementById('regMonthSelect');
  const eventNameFilter = document.getElementById('regEventNameFilter');
  const tbody = document.getElementById('regEventsTableBody');
  const showMore = document.getElementById('btnShowMore');
  let events = [];
  let visibleCount = 5;
  let searchTimer;
  const currentYear = new Date().getFullYear();
  Array.from({ length: 5 }, (_, offset) => currentYear - offset)
    .forEach(year => yearSelect.add(new Option(String(year), String(year))));

  function getPeriodEvents() {
    const semester = semesterSelect.value;
    const month = Number(monthSelect.value);
    return events.filter(event => {
      const date = new Date(event.event_start);
      return (!month || date.getMonth() + 1 === month) &&
        (!semester || (semester === '1' ? date.getMonth() < 6 : date.getMonth() >= 6));
    });
  }

  function renderDetails(periodEvents) {
    const nameTerms = normalizeSearchText(eventNameFilter.value).split(/\s+/).filter(Boolean);
    const filtered = periodEvents.filter(event =>
      nameTerms.every(term => normalizeSearchText(event.name).includes(term)));
    tbody.replaceChildren();
    filtered.slice(0, visibleCount).forEach(event => {
      const row = document.createElement('tr');
      [
        event.name,
        event.registrations,
        event.attended,
        `${event.registrations ? (event.attended / event.registrations * 100).toFixed(1) : '0.0'}%`,
        event.rating == null ? '—' : Number(event.rating).toFixed(1)
      ].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      tbody.appendChild(row);
    });
    if (!filtered.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 5;
      cell.textContent = nameTerms.length
        ? 'Không tìm thấy sự kiện phù hợp với tên đã nhập.'
        : 'Chưa có sự kiện trong khoảng thời gian đã chọn.';
      cell.style.textAlign = 'center';
      row.appendChild(cell);
      tbody.appendChild(row);
    }
    showMore.disabled = visibleCount >= filtered.length;
    showMore.textContent = filtered.length && visibleCount < filtered.length
      ? 'Xem thêm' : `Đã hiển thị tất cả (${Math.min(visibleCount, filtered.length)}/${filtered.length})`;
  }

  function render() {
    clearTimeout(searchTimer);
    const filtered = getPeriodEvents();
    const registrations = filtered.reduce((sum, event) => sum + Number(event.registrations || 0), 0);
    const attended = filtered.reduce((sum, event) => sum + Number(event.attended || 0), 0);
    const reviewCount = filtered.reduce((sum, event) => sum + Number(event.reviews_count || 0), 0);
    const ratingTotal = filtered.reduce((sum, event) =>
      sum + Number(event.rating || 0) * Number(event.reviews_count || 0), 0);
    document.getElementById('kpiRegTotal').textContent = String(registrations);
    document.getElementById('kpiRegAttended').textContent = String(attended);
    document.getElementById('kpiRegRating').textContent =
      reviewCount ? (ratingTotal / reviewCount).toFixed(1) : '—';

    const chartEvents = filtered
      .filter(event => Number(event.registrations || 0) > 0)
      .sort((left, right) => Number(right.registrations || 0) - Number(left.registrations || 0))
      .slice(0, 8);
    const maxRegistrations = Math.max(10, ...chartEvents.map(event => Number(event.registrations || 0)));
    const yStep = Math.max(1, Math.ceil(maxRegistrations / 4));
    const yMax = yStep * 4;
    const showSelectedEvent = event => {
      if (event) window.SEMSAuth.toast('info', event.title || event.label);
    };
    SEMSCharts.renderGroupedBarChart('regVsAttChart', {
      data: chartEvents.map(event => ({
        title: event.name,
        val1: Number(event.registrations || 0),
        val2: Number(event.attended || 0)
      })),
      yMax,
      height: 290,
      onBarClick: showSelectedEvent
    });
    SEMSCharts.renderScoreBarChart('ratingChart', {
      data: chartEvents.filter(event => event.rating != null).slice(0, 8).map(event => ({
        title: event.name,
        score: Number(event.rating)
      })),
      yMax: 5,
      height: 290,
      onBarClick: showSelectedEvent
    });

    renderDetails(filtered);
  }

  function load() {
    window.SEMSAuth.api.getAdminAnalytics('registrations', Number(yearSelect.value)).then(result => {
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
    clearTimeout(searchTimer);
    yearSelect.value = String(currentYear);
    semesterSelect.value = '';
    monthSelect.value = '';
    eventNameFilter.value = '';
    load();
  });
  [semesterSelect, monthSelect].forEach(select => select.addEventListener('change', render));
  eventNameFilter.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      visibleCount = 5;
      renderDetails(getPeriodEvents());
    }, 180);
  });
  yearSelect.addEventListener('change', load);
  showMore.addEventListener('click', () => {
    clearTimeout(searchTimer);
    visibleCount += 5;
    renderDetails(getPeriodEvents());
  });
  load();
});

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .trim();
}
