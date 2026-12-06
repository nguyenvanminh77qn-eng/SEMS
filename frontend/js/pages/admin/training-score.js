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

  function notify(type, message) {
    if (typeof window.SEMSAdminToast === 'function') {
      window.SEMSAdminToast(message, type === 'error' ? 'error' : 'success');
      return;
    }
    if (window.SEMSAuth && typeof window.SEMSAuth.toast === 'function') {
      window.SEMSAuth.toast(type, message);
    }
  }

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
        item.className || '', item.schoolYear || '', item.semester || '',
        `${item.activitiesCount} - `
      ].forEach((value, index) => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
          if (index === 6) {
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
      cell.colSpan = 10;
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
      window.SEMSAuth.api.adminRequest('GET', '/admin/training-scores').then(result => {
        if (!result.ok) {
          manager.records = [];
          notify('error', result.message || 'Không thể tải bảng điểm.');
        } else {
          manager.records = result.data || [];
        }
          return Promise.all([
            window.SEMSAuth.api.adminRequest('GET', '/admin/training-scores/options'),
            window.SEMSAuth.api.adminRequest('GET', '/admin/users/faculties')
          ]);
        }).then(([optionsResult, facultyResult]) => {
          if (optionsResult && optionsResult.ok) {
            const options = optionsResult.data || {};
            populateFilter(year, 'Tất cả năm học', options.schoolYears || []);
            populateFilter(semester, 'Tất cả học kỳ', options.semesters || []);
          } else {
            populateFilter(year, 'Tất cả năm học', manager.records.map(item => item.schoolYear));
            populateFilter(semester, 'Tất cả học kỳ', manager.records.map(item => item.semester));
          }
            if (!facultyResult || !facultyResult.ok) {
              faculties = Array.from(new Set(manager.records.map(item => item.faculty).filter(Boolean))).sort();
              notify('error', (facultyResult && facultyResult.message) || 'Không thể tải danh sách khoa đầy đủ.');
            } else {
              faculties = facultyResult.data || [];
            }
            renderFacultyOptions();
            manager.visibleCount = manager.pageSize;
            render();
          }).catch(() => {
            manager.records = [];
            notify('error', 'Không thể tải bảng điểm và danh sách khoa.');
            manager.visibleCount = manager.pageSize;
            render();
          });
    }

  function populateFilter(select, placeholder, values) {
        const selected = select.value;
        const uniqueValues = Array.from(new Set(values.filter(Boolean))).sort((a, b) => {
          if (select === year) return String(b).localeCompare(String(a), 'vi');
          return String(a).localeCompare(String(b), 'vi', { numeric: true });
        });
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
            notify('error', result.message || 'Không thể tải hoạt động.');
            return;
          }
          document.getElementById('activityModalTitle').textContent =
            `Chi tiết hoạt động - ${record.studentName} (${record.studentCode})`;
          document.getElementById('activityStudentSummary').textContent =
          `Sinh viên: ${record.studentName} (${record.studentCode}) · Khoa: ${record.faculty || '—'} · Lớp: ${record.className || '—'} · ${record.schoolYear || ''} ${record.semester || ''} · Điểm: ${record.score} (${record.rankName})`;
          const activityBody = document.getElementById('activityDetailsTableBody');
          activityBody.replaceChildren();
          result.data.forEach((activity, index) => {
            const row = document.createElement('tr');
            [
              index + 1,
              activity.name || activity.eventName,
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
        notify('info', 'Không có bảng điểm để xuất.');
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
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    });

    const importSelect = document.getElementById('importEventSelect');
    const importFileInput = document.getElementById('importFileInput');
    const importResultBox = document.getElementById('importResultBox');
    const importForm = document.getElementById('importTrainingForm');
    const submitImportBtn = document.getElementById('btnSubmitImport');

    document.getElementById('btnImportExcel').addEventListener('click', () => {
      importResultBox.hidden = true;
      importResultBox.textContent = '';
      importForm.reset();
      importSelect.replaceChildren(new Option('Đang tải danh sách sự kiện...', ''));
      openModal('modalImportTrainingScores');
      window.SEMSAuth.api.adminRequest('GET', '/admin/events').then(res => {
        importSelect.replaceChildren();
        const list = (res.ok && Array.isArray(res.data) ? res.data : [])
          .filter(ev => ev.status !== 'CANCELLED');
        if (!list.length) {
          importSelect.add(new Option('Chưa có sự kiện khả dụng', ''));
          return;
        }
        list.forEach(ev => {
          const pts = ev.trainingPoints != null ? ev.trainingPoints : 5;
          const unit = ev.organizerUnit || ev.organizerName || 'Chưa phân đơn vị';
          importSelect.add(new Option(`${ev.name} (${unit} · +${pts} điểm)`, String(ev.id)));
        });
      });
    });

    document.getElementById('btnDownloadTemplate').addEventListener('click', () => {
      const csv = '\uFEFFMSSV,Ghi chu\n4751050247,Tham gia day du\n';
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      link.download = 'mau-diem-danh-su-kien.csv';
      link.click();
      URL.revokeObjectURL(link.href);
    });

    importForm.addEventListener('submit', event => {
      event.preventDefault();
      const eventId = importSelect.value;
      const file = importFileInput.files && importFileInput.files[0];
      if (!eventId) {
        notify('error', 'Vui lòng chọn sự kiện.');
        return;
      }
      if (!file) {
        notify('error', 'Vui lòng chọn file .xlsx hoặc .csv.');
        return;
      }
      const formData = new FormData();
      formData.append('eventId', eventId);
      formData.append('file', file);
      submitImportBtn.disabled = true;
      submitImportBtn.textContent = 'Đang xử lý...';
      window.SEMSAuth.api.adminUpload('/admin/training-scores/import', formData).then(res => {
        submitImportBtn.disabled = false;
        submitImportBtn.textContent = 'Nhập điểm';
        if (!res.ok) {
          notify('error', res.message || 'Không thể nhập file điểm danh.');
          return;
        }
        const escText = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
        const d = res.data || {};
        const notFound = Array.isArray(d.notFoundCodes) ? d.notFoundCodes : [];
        importResultBox.hidden = false;
        importResultBox.innerHTML =
          `<div><strong>Sự kiện:</strong> ${escText(d.eventName || '')} (+${Number(d.pointsAwarded ?? 0)} điểm)</div>` +
          `<div>Tổng MSSV đọc được: <b>${Number(d.totalCodes ?? 0)}</b> · Cộng điểm mới: <b>${Number(d.importedCount ?? 0)}</b> · Đã có điểm trước đó: <b>${Number(d.alreadyRecordedCount ?? 0)}</b></div>` +
          (notFound.length ? `<div style="color:#B91C1C;margin-top:4px;">Không tìm thấy MSSV: ${escText(notFound.join(', '))}</div>` : '');
        notify('success', 'Đã cập nhật điểm danh và điểm rèn luyện.');
        load();
      });
    });

    load();
  });
