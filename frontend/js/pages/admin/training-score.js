function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .trim();
}

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('trainingTableBody');
  const manager = {
    records: [],
    filtered: [],
    visibleCount: 0,
    pageSize: 5
  };
  const year = document.getElementById('filterYear');
  const semester = document.getElementById('filterSemester');
  const inputs = [
    document.getElementById('filterStudentId'),
    document.getElementById('filterStudentName'),
    document.getElementById('filterFaculty'),
    document.getElementById('filterClass')
  ];
  const facultyInput = inputs[2];
  const facultyCombobox = document.getElementById('trainingFacultyCombobox');
  const facultyOptions = document.getElementById('trainingFacultyOptions');
  const facultyToggle = document.getElementById('trainingFacultyToggle');
  const rank = document.getElementById('filterRank');
  const selectAll = document.getElementById('selectAllResults');
  const showMore = document.getElementById('btnShowMore');
  let faculties = [];

  function render() {
    const [idQuery, nameQuery, facultyQuery, classQuery] = inputs.map(input => normalizeSearchText(input.value));
    manager.filtered = manager.records.filter(item =>
      (!year.value || item.schoolYear === year.value) &&
      (!semester.value || item.semester === semester.value) &&
      (!idQuery || normalizeSearchText(item.studentCode).includes(idQuery)) &&
      (!nameQuery || normalizeSearchText(item.studentName).includes(nameQuery)) &&
      (!facultyQuery || normalizeSearchText(item.faculty).includes(facultyQuery)) &&
      (!classQuery || normalizeSearchText(item.className).includes(classQuery)) &&
      (!rank.value || item.rankName === rank.value)
    );
    const total = manager.filtered.length;
    const eligible = manager.filtered.filter(item => item.eligible === true || item.eligible === 1).length;
    document.getElementById('kpiTotal').textContent = String(total);
    document.getElementById('kpiEligible').textContent = String(eligible);
    document.getElementById('kpiNotEligible').textContent = String(total - eligible);
    document.getElementById('trainingResultSummary').textContent = `Tìm thấy ${total} bảng điểm phù hợp.`;
    tbody.replaceChildren();
    manager.filtered.slice(0, manager.visibleCount).forEach(item => {
      const row = document.createElement('tr');
      const checkboxCell = document.createElement('td');
      checkboxCell.style.textAlign = 'center';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'table-checkbox training-row-checkbox';
      checkbox.dataset.id = String(item.id);
      checkboxCell.appendChild(checkbox);
      row.appendChild(checkboxCell);
      [
        item.studentCode, item.studentName, item.faculty || '',
        item.className || '', `${item.activitiesCount} - `
      ].forEach((value, index) => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        if (index === 4) {
          const link = document.createElement('a');
          link.href = '#';
          link.className = 'activity-detail-link';
          link.textContent = 'Xem chi tiết';
          link.addEventListener('click', event => {
            event.preventDefault();
            openActivityModal(item);
          });
          cell.appendChild(link);
        }
        row.appendChild(cell);
      });
      [item.score, item.rankName].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      tbody.appendChild(row);
    });
    if (!total) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 8;
      cell.textContent = 'Chưa có bảng điểm rèn luyện trong database phù hợp với bộ lọc.';
      cell.style.textAlign = 'center';
      cell.style.padding = '32px';
      row.appendChild(cell);
      tbody.appendChild(row);
    }
    showMore.disabled = manager.visibleCount >= total;
    showMore.textContent = total && manager.visibleCount < total
      ? 'Xem thêm' : `Đã hiển thị tất cả (${total}/${total})`;
    selectAll.checked = false;
    selectAll.indeterminate = false;
  }

  function load() {
    Promise.all([
      window.SEMSAuth.api.adminRequest('GET', '/admin/training-scores'),
      window.SEMSAuth.api.adminRequest('GET', '/admin/users/faculties')
    ]).then(([result, facultyResult]) => {
      if (!result.ok) {
        manager.records = [];
        window.SEMSAuth.toast('error', result.message || 'Không thể tải bảng điểm.');
      } else {
        manager.records = result.data || [];
        populateFilter(year, 'Tất cả năm học', manager.records.map(item => item.schoolYear));
        populateFilter(semester, 'Tất cả học kỳ', manager.records.map(item => item.semester));
      }
      if (!facultyResult.ok) {
        faculties = Array.from(new Set(manager.records.map(item => item.faculty).filter(Boolean))).sort();
        window.SEMSAuth.toast('error', facultyResult.message || 'Không thể tải danh sách khoa đầy đủ.');
      } else {
        faculties = facultyResult.data || [];
      }
      renderFacultyOptions();
      manager.visibleCount = manager.pageSize;
      render();
    }).catch(() => {
      manager.records = [];
      window.SEMSAuth.toast('error', 'Không thể tải bảng điểm và danh sách khoa.');
      manager.visibleCount = manager.pageSize;
      render();
    });
  }

  function populateFilter(select, placeholder, values) {
    const selected = select.value;
    const uniqueValues = Array.from(new Set(values.filter(Boolean))).sort();
    select.replaceChildren(new Option(placeholder, ''));
    uniqueValues.forEach(value => select.add(new Option(value, value)));
    if (uniqueValues.includes(selected)) select.value = selected;
  }

  function renderFacultyOptions() {
    const query = normalizeSearchText(facultyInput.value);
    const matches = faculties.filter(faculty => normalizeSearchText(faculty).includes(query));
    facultyOptions.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'faculty-combobox-empty';
      empty.textContent = 'Không tìm thấy khoa.';
      facultyOptions.appendChild(empty);
      return;
    }
    matches.forEach(faculty => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'faculty-combobox-option';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', String(facultyInput.value === faculty));
      option.textContent = faculty;
      option.addEventListener('click', () => {
        facultyInput.value = faculty;
        closeFacultyOptions();
        render();
      });
      facultyOptions.appendChild(option);
    });
  }

  function openFacultyOptions() {
    renderFacultyOptions();
    facultyOptions.hidden = false;
    facultyInput.setAttribute('aria-expanded', 'true');
    facultyToggle.setAttribute('aria-expanded', 'true');
  }

  function closeFacultyOptions() {
    facultyOptions.hidden = true;
    facultyInput.setAttribute('aria-expanded', 'false');
    facultyToggle.setAttribute('aria-expanded', 'false');
  }

  function openActivityModal(record) {
    window.SEMSAuth.api.adminRequest('GET', `/admin/training-scores/${record.id}/activities`).then(result => {
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message || 'Không thể tải hoạt động.');
        return;
      }
      document.getElementById('activityModalTitle').textContent =
        `Chi tiết hoạt động - ${record.studentName} (${record.studentCode})`;
      document.getElementById('activityStudentSummary').textContent =
        `Sinh viên: ${record.studentName} (${record.studentCode}) · Khoa: ${record.faculty || '—'} · Lớp: ${record.className || '—'} · Điểm: ${record.score} (${record.rankName})`;
      const activityBody = document.getElementById('activityDetailsTableBody');
      activityBody.replaceChildren();
      result.data.forEach((activity, index) => {
        const row = document.createElement('tr');
        [
          index + 1,
          activity.eventName || activity.name,
          activity.occurredAt ? new Date(activity.occurredAt).toLocaleDateString('vi-VN') : '',
          activity.organizer || '',
          activity.points
        ].forEach(value => {
          const cell = document.createElement('td');
          cell.textContent = String(value == null ? '' : value);
          row.appendChild(cell);
        });
        activityBody.appendChild(row);
      });
      if (!result.data.length) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 5;
        cell.textContent = 'Chưa có hoạt động được ghi nhận cho bảng điểm này.';
        row.appendChild(cell);
        activityBody.appendChild(row);
      }
      openModal('modalActivityDetails');
    });
  }

  document.getElementById('btnShowMore').addEventListener('click', () => {
    manager.visibleCount += manager.pageSize;
    render();
  });
  document.getElementById('btnResetFilter').addEventListener('click', () => {
    year.value = '';
    semester.value = '';
    inputs.forEach(input => { input.value = ''; });
    closeFacultyOptions();
    rank.value = '';
    load();
  });
  [year, semester].forEach(select => select.addEventListener('change', render));
  inputs.filter(input => input !== facultyInput).forEach(input => input.addEventListener('input', render));
  facultyInput.addEventListener('input', () => {
    openFacultyOptions();
    render();
  });
  facultyInput.addEventListener('focus', openFacultyOptions);
  facultyToggle.addEventListener('click', () => {
    if (facultyOptions.hidden) {
      openFacultyOptions();
      facultyInput.focus();
    } else {
      closeFacultyOptions();
    }
  });
  facultyInput.addEventListener('keydown', event => {
    const options = Array.from(facultyOptions.querySelectorAll('[role="option"]'));
    if (event.key === 'ArrowDown' && options.length) {
      event.preventDefault();
      options[0].focus();
    } else if (event.key === 'Escape') {
      closeFacultyOptions();
    }
  });
  facultyOptions.addEventListener('keydown', event => {
    const options = Array.from(facultyOptions.querySelectorAll('[role="option"]'));
    const activeIndex = options.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' && activeIndex < options.length - 1) {
      event.preventDefault();
      options[activeIndex + 1].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (activeIndex <= 0) facultyInput.focus();
      else options[activeIndex - 1].focus();
    } else if (event.key === 'Escape') {
      closeFacultyOptions();
      facultyInput.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!facultyCombobox.contains(event.target)) closeFacultyOptions();
  });
  rank.addEventListener('change', render);
  selectAll.addEventListener('change', () => {
    tbody.querySelectorAll('.training-row-checkbox').forEach(checkbox => {
      checkbox.checked = selectAll.checked;
    });
  });
  tbody.addEventListener('change', event => {
    if (!event.target.matches('.training-row-checkbox')) return;
    const checkboxes = Array.from(tbody.querySelectorAll('.training-row-checkbox'));
    selectAll.checked = checkboxes.length > 0 && checkboxes.every(item => item.checked);
    selectAll.indeterminate = checkboxes.some(item => item.checked) && !selectAll.checked;
  });
  document.getElementById('btnExportExcel').addEventListener('click', () => {
    const selectedIds = new Set(Array.from(tbody.querySelectorAll('.training-row-checkbox:checked'))
      .map(checkbox => Number(checkbox.dataset.id)));
    const exportRows = manager.filtered.filter(item => !selectedIds.size || selectedIds.has(item.id));
    if (!exportRows.length) {
      window.SEMSAuth.toast('info', 'Không có bảng điểm để xuất.');
      return;
    }
    const rows = [
      ['Mã sinh viên', 'Họ và tên', 'Khoa', 'Lớp', 'Năm học', 'Học kỳ', 'Điểm', 'Xếp hạng'],
      ...exportRows.map(item => [
        item.studentCode, item.studentName, item.faculty, item.className,
        item.schoolYear, item.semester, item.score, item.rankName
      ])
    ];
    const escapeXml = value => String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
    const widths = [120, 220, 240, 120, 110, 80, 80, 130];
    const columns = widths.map(width => `<Column ss:Width="${width}"/>`).join('');
    const worksheetRows = rows.map((row, rowIndex) => `<Row>${row.map((value, columnIndex) => {
      const isScore = rowIndex > 0 && columnIndex === 6 && Number.isFinite(Number(value));
      const type = isScore ? 'Number' : 'String';
      return `<Cell><Data ss:Type="${type}">${escapeXml(value)}</Data></Cell>`;
    }).join('')}</Row>`).join('');
    const workbook = `<?xml version="1.0" encoding="UTF-8"?>
      <?mso-application progid="Excel.Sheet"?>
      <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
        xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:x="urn:schemas-microsoft-com:office:excel"
        xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
        xmlns:html="http://www.w3.org/TR/REC-html40">
        <Worksheet ss:Name="Điểm rèn luyện">
          <Table ss:ExpandedColumnCount="8" ss:ExpandedRowCount="${rows.length}" x:FullColumns="1" x:FullRows="1">
            ${columns}${worksheetRows}
          </Table>
        </Worksheet>
      </Workbook>`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', workbook], {
      type: 'application/vnd.ms-excel;charset=utf-8'
    }));
    link.download = 'training-scores.xls';
    link.click();
    URL.revokeObjectURL(link.href);
  });

  load();
});
