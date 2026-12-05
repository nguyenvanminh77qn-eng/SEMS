function normalizeNotificationSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .trim();
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formNotification');
  const historyBody = document.getElementById('notificationHistoryBody');
  const titleFilter = document.getElementById('historyTitleFilter');
  const targetFilter = document.getElementById('historyTargetFilter');
  const senderFilter = document.getElementById('historySenderFilter');
  let history = [];

  function targetLabel(target) {
    const key = normalizeNotificationSearch(target).replace(/[\s._-]/g, '');
    const labels = {
      all: 'Tất cả người dùng',
      tatcanguoidung: 'Tất cả người dùng',
      toanhethong: 'Tất cả người dùng',
      sinhvien: 'Sinh viên',
      sinhvientoantruong: 'Sinh viên',
      student: 'Sinh viên',
      organizer: 'Organizer',
      admin: 'Admin'
    };
    return labels[key] || String(target || 'Chưa xác định');
  }

  function senderName(item) {
    return String(item.senderName || item.sender || '');
  }

  function senderLabel(item) {
    const roles = String(item.senderRoles || '').split(',');
    const roleLabels = { ADMIN: 'Admin', ORGANIZER: 'Organizer', STUDENT: 'Sinh viên' };
    const role = roleLabels[roles[0].trim()] || 'Người gửi';
    return `${role} - ${senderName(item)}`;
  }

  function renderHistory() {
    const titleQuery = normalizeNotificationSearch(titleFilter.value);
    const targetQuery = targetFilter.value;
    const senderQuery = normalizeNotificationSearch(senderFilter.value);
    const rows = history.filter(item =>
      normalizeNotificationSearch(item.title).includes(titleQuery) &&
      (!targetQuery || targetLabel(item.target) === targetQuery) &&
      normalizeNotificationSearch(senderName(item)).includes(senderQuery)
    );
    historyBody.replaceChildren();
    rows.forEach(item => {
      const row = document.createElement('tr');
      [
        item.title,
        targetLabel(item.target),
        senderLabel(item),
        new Date(item.sentAt).toLocaleString('vi-VN')
      ].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = String(value == null ? '' : value);
        row.appendChild(cell);
      });
      historyBody.appendChild(row);
    });
    if (!rows.length) {
      const row = document.createElement('tr');
      row.dataset.emptyState = 'true';
      const cell = document.createElement('td');
      cell.colSpan = 4;
      cell.textContent = history.length ? 'Không tìm thấy thông báo phù hợp.' : 'Chưa có thông báo trong database.';
      cell.style.textAlign = 'center';
      cell.style.padding = '32px';
      row.appendChild(cell);
      historyBody.appendChild(row);
    }
  }

  function loadHistory() {
    return window.SEMSAuth.api.adminRequest('GET', '/admin/notifications').then(result => {
      if (!result.ok) {
        window.SEMSAdminToast(result.message || 'Không thể tải lịch sử thông báo.', 'error');
        history = [];
      } else {
        history = result.data || [];
      }
      renderHistory();
    });
  }

  [titleFilter, senderFilter].forEach(input => input.addEventListener('input', renderHistory));
  targetFilter.addEventListener('change', renderHistory);

  document.getElementById('btnSubmitNotification').addEventListener('click', event => {
    event.preventDefault();
    const title = document.getElementById('notifyTitle').value.trim();
    const content = document.getElementById('notifyContent').value.trim();
    if (!title || !content) {
      window.SEMSAdminToast('Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo.', 'error');
      return;
    }
    const target = document.getElementById('notifyTarget').value;
    const labels = {
      ALL: 'tất cả người dùng',
      STUDENT: 'sinh viên',
      ORGANIZER: 'Organizer',
      ADMIN: 'Admin'
    };
    document.getElementById('notificationConfirmText').textContent =
      `Gửi thông báo cho ${labels[target]}?`;
    document.getElementById('btnConfirmSend').dataset.target = target;
    openModal('modalConfirmSend');
  });

  document.getElementById('btnCancelNotification').addEventListener('click', () => form.reset());

  document.getElementById('btnConfirmSend').addEventListener('click', event => {
    const button = event.currentTarget;
    const target = button.dataset.target;
    const request = {
      title: document.getElementById('notifyTitle').value.trim(),
      content: document.getElementById('notifyContent').value.trim(),
      target,
      scope: 'ALL',
      facultyName: null
    };
    button.disabled = true;
    window.SEMSAuth.api.adminRequest('POST', '/admin/notifications', request).then(result => {
      button.disabled = false;
      if (!result.ok) {
        window.SEMSAdminToast(result.message || 'Không thể gửi thông báo.', 'error');
        return;
      }
      closeModal('modalConfirmSend');
      form.reset();
      window.SEMSAdminToast(`Đã gửi thông báo đến ${result.data.recipientCount} tài khoản.`);
      return loadHistory();
    });
  });

  loadHistory();
});
