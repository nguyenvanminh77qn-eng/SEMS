function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .trim();
}

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('studentsTableBody');
  const selectAll = document.getElementById('selectAll');
  const dots = document.getElementById('paginationDotsContainer');
  const prev = document.getElementById('prevPageBtn');
  const next = document.getElementById('nextPageBtn');
  const search = [
    document.getElementById('searchStudentId'),
    document.getElementById('searchStudentName'),
    document.getElementById('searchFaculty'),
    document.getElementById('searchEmail')
  ];
  const facultyCombobox = document.getElementById('facultyCombobox');
  const searchFacultyOptions = document.getElementById('searchFacultyOptions');
  const facultyComboboxToggle = document.getElementById('facultyComboboxToggle');
  const facultySelects = [
    document.getElementById('addFaculty'),
    document.getElementById('editFaculty')
  ];
  const roleFilter = document.getElementById('roleFilter');
  const statusFilter = document.getElementById('statusFilter');
  let students = [];
  let filtered = [];
  let page = 1;
  const pageSize = 9;
  let activeAccount = null;
  let pendingDelete = [];
  let faculties = [];

  function mapAccount(row) {
    const roles = String(row.roles || '').split(',');
    const role = roles.includes('ADMIN') ? 'Admin'
      : roles.includes('ORGANIZER') ? 'Organizer' : 'Sinh viên';
    return {
      userId: Number(row.accountId),
      id: String(row.studentCode || row.accountId),
      name: row.fullName || '',
      faculty: row.facultyName || '',
      email: row.email,
      role,
      status: row.status === 'LOCKED' ? 'Khóa' : 'Hoạt động'
    };
  }

  function loadAccounts() {
    Promise.all([
      window.SEMSAuth.api.adminRequest('GET', '/admin/users'),
      window.SEMSAuth.api.adminRequest('GET', '/admin/users/faculties')
    ]).then(([result, facultyResult]) => {
      if (!result.ok) {
        students = [];
        window.SEMSAuth.toast('error', result.message || 'Không thể tải danh sách tài khoản.');
      } else {
        students = (result.data || []).map(mapAccount);
      }
      if (!facultyResult.ok) {
        faculties = Array.from(new Set(students.map(account => account.faculty).filter(Boolean))).sort();
        window.SEMSAuth.toast('error', facultyResult.message || 'Không thể tải danh sách khoa đầy đủ.');
      } else {
        faculties = facultyResult.data || [];
      }
      populateFacultySelects();
      renderFacultyOptions();
      applyFilter();
    }).catch(() => {
      window.SEMSAuth.toast('error', 'Không thể tải danh sách tài khoản và khoa.');
    });
  }

  function populateFacultySelects() {
    facultySelects.forEach(select => {
      const selected = select.value;
      const values = Array.from(new Set([...faculties, selected].filter(Boolean))).sort();
      select.replaceChildren(new Option('Chọn khoa', ''));
      values.forEach(faculty => select.add(new Option(faculty, faculty)));
      if (values.includes(selected)) select.value = selected;
    });
  }

  function renderFacultyOptions() {
    const query = normalizeSearchText(search[2].value);
    const matches = faculties.filter(faculty => normalizeSearchText(faculty).includes(query));
    searchFacultyOptions.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'faculty-combobox-empty';
      empty.textContent = 'Không tìm thấy khoa.';
      searchFacultyOptions.appendChild(empty);
      return;
    }
    matches.forEach(faculty => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'faculty-combobox-option';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', String(search[2].value === faculty));
      option.textContent = faculty;
      option.addEventListener('click', () => {
        search[2].value = faculty;
        closeFacultyOptions();
        applyFilter();
      });
      searchFacultyOptions.appendChild(option);
    });
  }

  function openFacultyOptions() {
    renderFacultyOptions();
    searchFacultyOptions.hidden = false;
    search[2].setAttribute('aria-expanded', 'true');
    facultyComboboxToggle.setAttribute('aria-expanded', 'true');
  }

  function closeFacultyOptions() {
    searchFacultyOptions.hidden = true;
    search[2].setAttribute('aria-expanded', 'false');
    facultyComboboxToggle.setAttribute('aria-expanded', 'false');
  }

  function roleCode(role) {
    return role === 'Organizer' || role === 'ORGANIZER' ? 'ORGANIZER' : 'STUDENT';
  }

  function renderTable() {
    tbody.replaceChildren();
    const total = filtered.length;
    document.getElementById('studentResultSummary').textContent = `Tìm thấy ${total} tài khoản phù hợp.`;
    const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);
    if (!pageItems.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 8;
      cell.textContent = students.length ? 'Không tìm thấy tài khoản phù hợp.' : 'Chưa có tài khoản trong database.';
      cell.style.textAlign = 'center';
      cell.style.padding = '32px';
      row.appendChild(cell);
      tbody.appendChild(row);
      selectAll.checked = false;
      return;
    }

    pageItems.forEach(account => {
      const row = document.createElement('tr');
      const checkboxCell = document.createElement('td');
      checkboxCell.style.textAlign = 'center';
      if (account.role !== 'Admin') {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'table-checkbox row-checkbox';
        checkbox.dataset.id = String(account.userId);
        checkboxCell.appendChild(checkbox);
      }
      row.appendChild(checkboxCell);
      [
        account.id, account.name, account.faculty || 'Chưa cập nhật',
        account.email, account.role, account.status
      ].forEach((value, index) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        if (index === 5) cell.className = account.status === 'Khóa' ? 'status-text-locked' : 'status-text-active';
        row.appendChild(cell);
      });

      const actionsCell = document.createElement('td');
      actionsCell.className = 'table-actions';
      if (account.role !== 'Admin') {
        actionsCell.append(
          createActionButton('Chỉnh sửa tài khoản', 'edit', () => openEdit(account)),
          createActionButton('Xóa tài khoản', 'delete', () => confirmDelete([account])),
          createActionButton(account.status === 'Khóa' ? 'Mở khóa tài khoản' : 'Khóa tài khoản',
            account.status === 'Khóa' ? 'unlock' : 'lock', () => confirmToggle(account)),
          createActionButton('Phân quyền tài khoản', 'permission', () => openPermissions(account))
        );
      } else {
        actionsCell.textContent = '—';
      }
      row.appendChild(actionsCell);
      tbody.appendChild(row);
    });
    updateSelectAll();
  }

  function createActionButton(label, action, callback) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `action-icon-btn${action === 'permission' ? ' icon-shield' : ''}`;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = action === 'edit'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>'
      : action === 'delete'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>'
        : action === 'lock' || action === 'unlock'
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="${action === 'unlock' ? 'M7 11V7a5 5 0 0 1 10 0v1' : 'M7 11V7a5 5 0 0 1 10 0v4'}"></path></svg>`
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>';
    button.addEventListener('click', callback);
    return button;
  }

  function renderPagination() {
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    prev.disabled = page <= 1;
    next.disabled = page >= pageCount;
    dots.replaceChildren();
    for (let index = 1; index <= pageCount; index++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `dot ${index === page ? 'active' : ''}`;
      dot.title = `Trang ${index}`;
      dot.setAttribute('aria-label', `Trang ${index}`);
      dot.addEventListener('click', () => { page = index; render(); });
      dots.appendChild(dot);
    }
  }

  function render() {
    renderTable();
    renderPagination();
  }

  function applyFilter() {
    const [idQuery, nameQuery, facultyQuery, emailQuery] = search.map(input => normalizeSearchText(input.value));
    filtered = students.filter(account =>
      (!idQuery || normalizeSearchText(account.id).includes(idQuery)) &&
      (!nameQuery || normalizeSearchText(account.name).includes(nameQuery)) &&
      (!facultyQuery || normalizeSearchText(account.faculty).includes(facultyQuery)) &&
      (!emailQuery || normalizeSearchText(account.email).includes(emailQuery)) &&
      (!roleFilter.value || account.role === roleFilter.value) &&
      (!statusFilter.value || account.status === statusFilter.value)
    );
    page = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
    render();
  }

  function updateSelectAll() {
    const boxes = Array.from(tbody.querySelectorAll('.row-checkbox'));
    selectAll.checked = boxes.length > 0 && boxes.every(box => box.checked);
    selectAll.indeterminate = boxes.some(box => box.checked) && !selectAll.checked;
  }

  function updateAccount(account, request) {
    return window.SEMSAuth.api.adminRequest('PATCH', `/admin/users/${account.userId}`, request);
  }

  function openEdit(account) {
    activeAccount = account;
    if (account.faculty && !Array.from(document.getElementById('editFaculty').options)
      .some(option => option.value === account.faculty)) {
      document.getElementById('editFaculty').add(new Option(account.faculty, account.faculty));
    }
    document.getElementById('editOriginalId').value = String(account.userId);
    document.getElementById('editStudentId').value = account.id;
    document.getElementById('editFullName').value = account.name;
    document.getElementById('editFaculty').value = account.faculty;
    document.getElementById('editEmail').value = account.email;
    document.getElementById('editRole').value = account.role;
    document.getElementById('editStatus').value = account.status;
    openModal('modalEditAccount');
  }

  function confirmDelete(accounts) {
    pendingDelete = accounts;
    document.getElementById('deleteConfirmMessage').textContent =
      `Vô hiệu hóa ${accounts.length} tài khoản đã chọn? Dữ liệu lịch sử sẽ được giữ lại.`;
    openModal('modalDeleteConfirm');
  }

  function confirmToggle(account) {
    activeAccount = account;
    const lock = account.status !== 'Khóa';
    document.getElementById('lockModalTitle').textContent = lock ? 'Khóa tài khoản' : 'Mở khóa tài khoản';
    document.getElementById('lockConfirmMessage').textContent =
      `Bạn có chắc muốn ${lock ? 'khóa' : 'mở khóa'} tài khoản ${account.name} (${account.id})?`;
    openModal('modalLockConfirm');
  }

  function openPermissions(account) {
    activeAccount = account;
    document.getElementById('permStudentName').textContent = `${account.name} (${account.id})`;
    document.getElementById('permStudentEmail').textContent = `Email: ${account.email}`;
    document.getElementById('permCurrentRole').textContent = account.role;
    document.getElementById('radioRoleOrganizer').checked = account.role === 'Organizer';
    document.getElementById('radioRoleStudent').checked = account.role !== 'Organizer';
    openModal('modalPermissions');
  }

  document.getElementById('formAddAccount').addEventListener('submit', event => {
    event.preventDefault();
    const code = document.getElementById('addStudentId').value.trim();
    const fullName = document.getElementById('addFullName').value.trim();
    const facultyName = document.getElementById('addFaculty').value;
    const email = document.getElementById('addEmail').value.trim();
    const role = document.getElementById('addRole').value;
    if (!/^\d{10}$/.test(code) || !event.currentTarget.reportValidity()) {
      window.SEMSAuth.toast('error', 'Mã sinh viên phải gồm đúng 10 chữ số và các trường phải hợp lệ.');
      return;
    }
    if (!/^[a-z]+\d{10}@st\.qnu\.edu\.vn$/i.test(email) ||
        !email.toLowerCase().endsWith(`${code}@st.qnu.edu.vn`)) {
      window.SEMSAuth.toast('error', 'Email phải là email trường có 10 số cuối trùng với mã sinh viên.');
      document.getElementById('addEmail').focus();
      return;
    }
    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Đang tạo...';
    window.SEMSAuth.api.createAdminAccount({
      studentCode: code, fullName, facultyName, email, role: roleCode(role)
    }).then(result => {
      button.disabled = false;
      button.textContent = 'Thêm';
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message || 'Không thể tạo tài khoản.');
        return;
      }
      event.currentTarget.reset();
      closeModal('modalAddAccount');
      window.SEMSAuth.toast('success', `Đã tạo tài khoản và gửi mật khẩu tạm thời đến ${email}.`);
      loadAccounts();
    });
  });

  document.getElementById('formEditAccount').addEventListener('submit', event => {
    event.preventDefault();
    if (!activeAccount) return;
    const request = {
      fullName: document.getElementById('editFullName').value.trim(),
      email: document.getElementById('editEmail').value.trim(),
      facultyName: document.getElementById('editFaculty').value,
      role: roleCode(document.getElementById('editRole').value)
    };
    const status = document.getElementById('editStatus').value === 'Khóa' ? 'LOCKED' : 'ACTIVE';
    updateAccount(activeAccount, request).then(result => {
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message || 'Không thể cập nhật tài khoản.');
        return;
      }
      const statusRequest = status === (activeAccount.status === 'Khóa' ? 'LOCKED' : 'ACTIVE')
        ? Promise.resolve({ ok: true })
        : window.SEMSAuth.api.adminRequest('PATCH', `/admin/users/${activeAccount.userId}/status`, { status });
      return statusRequest.then(statusResult => {
        if (!statusResult.ok) {
          window.SEMSAuth.toast('error', statusResult.message || 'Đã lưu thông tin nhưng không cập nhật được trạng thái.');
          loadAccounts();
          return;
        }
        closeModal('modalEditAccount');
        window.SEMSAuth.toast('success', 'Đã cập nhật tài khoản.');
        loadAccounts();
      });
    });
  });

  document.getElementById('formPermissions').addEventListener('submit', event => {
    event.preventDefault();
    if (!activeAccount) return;
    const role = document.querySelector('input[name="newRole"]:checked').value;
    updateAccount(activeAccount, {
      fullName: activeAccount.name, email: activeAccount.email,
      facultyName: activeAccount.faculty, role: roleCode(role)
    }).then(result => {
      if (!result.ok) {
        window.SEMSAuth.toast('error', result.message || 'Không thể cập nhật vai trò.');
        return;
      }
      closeModal('modalPermissions');
      window.SEMSAuth.toast('success', `Đã đổi vai trò của ${activeAccount.name}.`);
      loadAccounts();
    });
  });

  document.getElementById('btnExecuteToggleLock').addEventListener('click', () => {
    if (!activeAccount) return;
    const status = activeAccount.status === 'Khóa' ? 'ACTIVE' : 'LOCKED';
    window.SEMSAuth.api.adminRequest('PATCH', `/admin/users/${activeAccount.userId}/status`, { status })
      .then(result => {
        if (!result.ok) {
          window.SEMSAuth.toast('error', result.message || 'Không thể đổi trạng thái tài khoản.');
          return;
        }
        closeModal('modalLockConfirm');
        window.SEMSAuth.toast('success', 'Đã cập nhật trạng thái tài khoản.');
        loadAccounts();
      });
  });

  document.getElementById('btnExecuteDelete').addEventListener('click', () => {
    if (!pendingDelete.length) return;
    const button = document.getElementById('btnExecuteDelete');
    button.disabled = true;
    Promise.all(pendingDelete.map(account =>
      window.SEMSAuth.api.adminRequest('DELETE', `/admin/users/${account.userId}`)
    )).then(results => {
      const failed = results.find(result => !result.ok);
      if (failed) {
        const successfulCount = results.filter(result => result.ok).length;
        const failedCount = results.length - successfulCount;
        window.SEMSAuth.toast('error',
          `Đã vô hiệu hóa ${successfulCount}/${results.length} tài khoản. ${failedCount} tài khoản thất bại. ${failed.message || ''}`.trim());
        closeModal('modalDeleteConfirm');
      } else {
        window.SEMSAuth.toast('success', `Đã vô hiệu hóa ${results.length} tài khoản.`);
        closeModal('modalDeleteConfirm');
      }
      pendingDelete = [];
      loadAccounts();
    }).catch(() => {
      window.SEMSAuth.toast('error', 'Đã xảy ra lỗi khi xóa tài khoản. Vui lòng thử lại.');
    }).finally(() => {
      button.disabled = false;
    });
  });

  document.getElementById('btnAddAccount').addEventListener('click', () => openModal('modalAddAccount'));
  document.getElementById('btnDeleteSelected').addEventListener('click', () => {
    const ids = new Set(Array.from(tbody.querySelectorAll('.row-checkbox:checked')).map(box => Number(box.dataset.id)));
    const selected = students.filter(account => ids.has(account.userId) && account.role !== 'Admin');
    if (!selected.length) {
      window.SEMSAuth.toast('error', 'Chọn ít nhất một tài khoản có thể vô hiệu hóa.');
      return;
    }
    confirmDelete(selected);
  });
  document.getElementById('btnReset').addEventListener('click', () => {
    search.forEach(input => { input.value = ''; });
    roleFilter.value = '';
    statusFilter.value = '';
    page = 1;
    applyFilter();
  });
  document.getElementById('addStudentId').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  search.forEach(input => input.addEventListener('input', () => {
    if (input === search[2]) {
      renderFacultyOptions();
      openFacultyOptions();
    }
    applyFilter();
  }));
  facultyComboboxToggle.addEventListener('click', () => {
    if (searchFacultyOptions.hidden) {
      openFacultyOptions();
      search[2].focus();
    } else {
      closeFacultyOptions();
    }
  });
  search[2].addEventListener('focus', openFacultyOptions);
  search[2].addEventListener('keydown', event => {
    const options = Array.from(searchFacultyOptions.querySelectorAll('[role="option"]'));
    const activeIndex = options.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' && options.length) {
      event.preventDefault();
      options[Math.min(activeIndex + 1, options.length - 1)].focus();
    } else if (event.key === 'Escape') {
      closeFacultyOptions();
    }
  });
  searchFacultyOptions.addEventListener('keydown', event => {
    const options = Array.from(searchFacultyOptions.querySelectorAll('[role="option"]'));
    const activeIndex = options.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' && activeIndex < options.length - 1) {
      event.preventDefault();
      options[activeIndex + 1].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (activeIndex <= 0) search[2].focus();
      else options[activeIndex - 1].focus();
    } else if (event.key === 'Escape') {
      closeFacultyOptions();
      search[2].focus();
    }
  });
  document.addEventListener('click', event => {
    if (!facultyCombobox.contains(event.target)) closeFacultyOptions();
  });
  [roleFilter, statusFilter].forEach(select => select.addEventListener('change', applyFilter));
  selectAll.addEventListener('change', () => {
    tbody.querySelectorAll('.row-checkbox').forEach(box => { box.checked = selectAll.checked; });
  });
  tbody.addEventListener('change', event => {
    if (event.target.matches('.row-checkbox')) updateSelectAll();
  });
  prev.addEventListener('click', () => { if (page > 1) { page--; render(); } });
  next.addEventListener('click', () => {
    if (page < Math.ceil(filtered.length / pageSize)) { page++; render(); }
  });
  loadAccounts();
});
