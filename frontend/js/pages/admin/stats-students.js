document.addEventListener('DOMContentLoaded', () => {
  const yearSelect = document.getElementById('studentYearSelect');
  const tbody = document.getElementById('studentParticipationTableBody');
  const monthNames = Array.from({ length: 12 }, (_, index) => `Tháng ${index + 1}`);
  let events = [];
  const currentYear = new Date().getFullYear();
  Array.from({ length: 5 }, (_, offset) => currentYear - offset)
    .forEach(year => yearSelect.add(new Option(String(year), String(year))));

  function attendanceRate(attended, registrations) {
    return registrations ? attended / registrations * 100 : 0;
  }

  function monthlyReports() {
    const reports = monthNames.map((name, index) => ({
      month: index + 1,
      name,
      events: [],
      registrations: 0,
      attended: 0
    }));
    events.forEach(event => {
      const month = new Date(event.event_start).getMonth();
      if (!Number.isInteger(month) || month < 0 || month > 11) return;
      const report = reports[month];
      report.events.push(event);
      report.registrations += Number(event.registrations || 0);
      report.attended += Number(event.attended || 0);
    });
    return reports;
  }

  function render() {
    const reports = monthlyReports();
    const registrations = reports.reduce((sum, item) => sum + item.registrations, 0);
    const attended = reports.reduce((sum, item) => sum + item.attended, 0);
    const rate = attendanceRate(attended, registrations);
    document.getElementById('kpiStudentRegistrations').textContent = String(registrations);
    document.getElementById('kpiStudentAttended').textContent = String(attended);
    document.getElementById('kpiStudentRate').textContent = `${rate.toFixed(1)}%`;

    const chartData = events.length ? reports.map(item => ({
      label: `T${item.month}`,
      title: item.name,
      month: item.month,
      val1: item.registrations,
      val2: item.attended,
      rate: attendanceRate(item.attended, item.registrations)
    })) : [];
    const maxValue = Math.max(10, ...chartData.flatMap(item => [item.val1, item.val2]));
    SEMSCharts.renderGroupedBarChart('studentParticipationChart', {
      data: chartData,
      yMax: maxValue,
      height: 300,
      width: 850,
      showLabels: true,
      onBarClick: item => {
        if (!item) return;
        const month = reports[item.month - 1];
        window.SEMSAuth.toast('info',
          `${item.title}: ${month.registrations} lượt đăng ký, ${month.attended} lượt tham gia, tỷ lệ tham gia ${item.rate.toFixed(1)}%.`);
      }
    });

    tbody.replaceChildren();
    const availableReports = reports.filter(item => item.events.length);
    availableReports.forEach(item => {
      const row = document.createElement('tr');
      [
        item.name,
        item.registrations,
        item.attended,
        `${attendanceRate(item.attended, item.registrations).toFixed(1)}%`
      ].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value);
        row.appendChild(cell);
      });
      const actionCell = document.createElement('td');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'table-link';
      button.textContent = 'Xem chi tiết';
      button.addEventListener('click', () => openMonthDetail(item));
      actionCell.appendChild(button);
      row.appendChild(actionCell);
      tbody.appendChild(row);
    });
    if (!availableReports.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 5;
      cell.textContent = 'Chưa có sự kiện hoặc lượt đăng ký trong năm này.';
      cell.style.textAlign = 'center';
      row.appendChild(cell);
      tbody.appendChild(row);
    }
  }

  function openMonthDetail(report) {
    const registrations = report.events.reduce((sum, event) => sum + Number(event.registrations || 0), 0);
    const attended = report.events.reduce((sum, event) => sum + Number(event.attended || 0), 0);
    document.getElementById('studentMonthDetailTitle').textContent =
      `${report.name} - ${report.events.length} sự kiện`;
    document.getElementById('studentMonthSummary').textContent =
      `Tổng kết: ${registrations} lượt đăng ký, ${attended} lượt tham gia, tỷ lệ tham gia ${attendanceRate(attended, registrations).toFixed(1)}%.`;
    const detailBody = document.getElementById('studentMonthEventsTableBody');
    detailBody.replaceChildren();
    report.events.forEach(event => {
      const row = document.createElement('tr');
      const eventRegistrations = Number(event.registrations || 0);
      const eventAttended = Number(event.attended || 0);
      [
        event.name,
        event.organizer,
        eventRegistrations,
        eventAttended,
        `${attendanceRate(eventAttended, eventRegistrations).toFixed(1)}%`
      ].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      detailBody.appendChild(row);
    });
    openModal('modalStudentMonthDetail');
  }

  function load() {
    window.SEMSAuth.api.getAdminAnalytics('students', Number(yearSelect.value)).then(result => {
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message);
        events = [];
      } else {
        events = result.data.events || [];
      }
      render();
    });
  }

  document.getElementById('btnFilterSubmit').addEventListener('click', load);
  document.getElementById('btnResetFilter').addEventListener('click', () => {
    yearSelect.value = String(currentYear);
    load();
  });
  yearSelect.addEventListener('change', load);
  load();
});
