document.addEventListener('DOMContentLoaded', () => {
  const { qs, qsa, esc, fmt, icon, hydrateIcons, FALLBACK_IMAGE, IMG_ONERROR, showToast, showModal, hideModal, modalHeader, slideTabs } = SEMSEvents;
  const modalId = 'modalEvent';
  const grid = qs('#eventGrid');
  let events = [];
  let organizers = [];
  let activeFilter = 'all';

  function statusOf(event) {
    if (event.status === 'CANCELLED') return 'Đã hủy';
    if (event.status === 'LOCKED') return 'Đã khóa';
    const now = new Date();
    if (now < new Date(event.endTime)) {
      return now < new Date(event.startTime) ? 'Sắp diễn ra' : 'Đang diễn ra';
    }
    return 'Đã kết thúc';
  }

  function dateInput(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function eventById(id) {
    return events.find(event => Number(event.id) === Number(id));
  }

  function hasEnded(event) {
    return new Date(event.endTime) <= new Date();
  }

  function canDelete(event) {
    return event.registered === 0 && new Date(event.startTime) > new Date();
  }

  function mapEvent(row) {
    return {
      ...row,
      title: row.name,
      unit: row.organizerUnit || '',
      startTime: row.eventStart,
      endTime: row.eventEnd,
      capacity: Number(row.capacity || 0),
      registered: Number(row.registered || 0),
      attendance: Number(row.attendance || 0),
      absent: Number(row.absent || 0),
      trainingPoints: Number(row.trainingPoints ?? row.training_points ?? 0),
      coverData: row.coverData || ''
    };
  }

  function render() {
    const query = qs('#eventSearch').value.trim().toLocaleLowerCase('vi');
    const visible = events.filter(event => {
      const matchesQuery = `${event.title || ''} ${event.location || ''} ${event.unit || ''} ${event.organizerName || ''}`
        .toLocaleLowerCase('vi').includes(query);
      return matchesQuery && (activeFilter === 'all' || statusOf(event) === activeFilter);
    });

    grid.innerHTML = visible.map(event => {
      const image = event.coverData || FALLBACK_IMAGE;
      const status = statusOf(event);
      const statusClass = ({ 'Đang diễn ra': 'live', 'Sắp diễn ra': 'soon', 'Đã khóa': 'lock', 'Đã hủy': 'cancel' })[status] || 'done';
      const lockAction = event.status === 'LOCKED'
        ? (!hasEnded(event) ? `<button type="button" class="btn btn-outline" data-event-action="unlock" data-id="${event.id}">${icon('unlock')}Mở khóa</button>` : '')
        : (!hasEnded(event) ? `<button type="button" class="btn btn-outline" data-event-action="lock" data-id="${event.id}">${icon('lock')}Khóa</button>` : '');
      return `
        <article class="card ev-card">
          <img class="ev-img ev-card-img" src="${esc(image)}" alt="" ${IMG_ONERROR}>
          <div class="ev-card-body">
            <div class="ev-card-top">
              <span class="ev-status ${statusClass}">${status}</span>
            </div>
            <h3>${esc(event.title)}</h3>
            <p class="ev-card-desc">${esc(event.description || '')}</p>
            <div class="ev-info-list">
              <div class="ev-info-row">${icon('clock')}<span>${esc(fmt(event.startTime))} – ${esc(fmt(event.endTime))}</span></div>
              <div class="ev-info-row">${icon('place')}<span>${esc(event.location || '')}</span></div>
              <div class="ev-info-row">${icon('unit')}<span>${esc(event.unit || '')}</span></div>
              <div class="ev-info-row">${icon('group')}<span>Đã đăng ký <b>${event.registered}</b> / ${event.capacity || '—'} người</span></div>
            </div>
            <div class="ev-card-actions">
              <button type="button" class="btn btn-outline" data-event-action="view" data-id="${event.id}">${icon('view')}Chi tiết</button>
              ${event.status === 'LOCKED' && !hasEnded(event) ? `<button type="button" class="btn btn-outline" data-event-action="edit" data-id="${event.id}">${icon('edit')}Sửa</button>` : ''}
              ${event.status !== 'CANCELLED' ? lockAction : ''}
              ${event.status !== 'CANCELLED' && !hasEnded(event) ? `<button type="button" class="btn btn-outline" data-event-action="cancel" data-id="${event.id}">${icon('block')}Hủy sự kiện</button>` : ''}
              ${canDelete(event) ? `<button type="button" class="btn btn-danger" data-event-action="delete" data-id="${event.id}">${icon('delete')}Xóa</button>` : ''}
            </div>
          </div>
        </article>`;
    }).join('') || '<div class="ev-empty">Không có sự kiện phù hợp trong database.</div>';
    hydrateIcons(grid);
  }

  function loadEvents() {
    return window.SEMSAuth.api.adminRequest('GET', '/admin/events').then(result => {
      if (!result.ok) {
        showToast(result.message || 'Không thể tải danh sách sự kiện.', true);
        grid.innerHTML = '<div class="ev-empty">Không thể tải danh sách sự kiện.</div>';
        return false;
      }
      events = (result.data || []).map(mapEvent);
      render();
      return true;
    });
  }

  function loadOrganizers() {
    return window.SEMSAuth.api.adminRequest('GET', '/admin/users').then(result => {
      if (!result.ok) {
        showToast(result.message || 'Không thể tải danh sách Organizer.', true);
        return false;
      }
      organizers = (result.data || []).filter(user =>
        user.status === 'ACTIVE' && String(user.roles || '').split(',').includes('ORGANIZER'));
      return true;
    });
  }

  function showForm(id = null) {
    const old = id ? eventById(id) : null;
    if (id && (!old || old.status !== 'LOCKED')) {
      showToast('Chỉ có thể chỉnh sửa sự kiện đang khóa.', true);
      return;
    }
    if (!organizers.length) {
      showToast('Cần có ít nhất một tài khoản Organizer đang hoạt động để tạo sự kiện.', true);
      return;
    }
    let coverData = old ? old.coverData : '';
    const organizerOptions = organizers.map(user =>
      `<option value="${user.accountId}" ${old && old.organizerId === user.accountId ? 'selected' : ''}>${esc(user.fullName)} (${esc(user.email)})</option>`
    ).join('');

    showModal(modalId, `
      ${modalHeader(old ? 'Chỉnh sửa sự kiện' : 'Tạo sự kiện mới')}
      <div class="modal-body ev-modal-body">
        <form id="eventForm" class="ev-form-stack">
          <div class="form-group">
            <label class="form-label">Ảnh sự kiện (tối đa 1.4 MB)</label>
            <label class="ev-upload" for="eventImage">
              <span id="eventUploadHint">${coverData ? `<img id="eventPreview" src="${esc(coverData)}" alt="">` : 'Chọn ảnh sự kiện'}</span>
              <input id="eventImage" type="file" accept="image/*">
            </label>
          </div>
          <div class="form-group">
            <label class="form-label" for="eventName">Tên sự kiện *</label>
            <input id="eventName" class="form-control" name="name" maxlength="255" required value="${esc(old ? old.title : '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="eventDescription">Mô tả *</label>
            <textarea id="eventDescription" class="form-control ev-textarea" name="description" maxlength="10000" required>${esc(old ? old.description : '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label" for="eventLocation">Địa điểm *</label>
            <input id="eventLocation" class="form-control" name="location" maxlength="255" required value="${esc(old ? old.location : '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="eventUnit">Khoa / đơn vị tổ chức *</label>
            <input id="eventUnit" class="form-control" name="organizerUnit" maxlength="150" required value="${esc(old ? old.unit : '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="eventOrganizer">Organizer phụ trách *</label>
            <select id="eventOrganizer" class="form-control" name="organizerId" required>${organizerOptions}</select>
          </div>
          <div class="ev-form-grid">
            <div class="form-group">
              <label class="form-label" for="eventStart">Bắt đầu *</label>
              <input id="eventStart" class="form-control" type="datetime-local" name="startTime" required value="${esc(old ? dateInput(old.startTime) : '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="eventEnd">Kết thúc *</label>
              <input id="eventEnd" class="form-control" type="datetime-local" name="endTime" required value="${esc(old ? dateInput(old.endTime) : '')}">
            </div>
          </div>
          <div class="ev-form-grid">
            <div class="form-group">
              <label class="form-label" for="eventCapacity">Sức chứa *</label>
              <input id="eventCapacity" class="form-control" type="number" min="${old ? Math.max(1, old.registered) : 1}" step="1" name="maxParticipants" required value="${old && old.capacity ? old.capacity : ''}">
            </div>
            <div class="form-group">
              <label class="form-label" for="eventTrainingPoints">Điểm rèn luyện *</label>
              <input id="eventTrainingPoints" class="form-control" type="number" min="0" max="100" step="1" name="trainingPoints" required value="${old ? (old.trainingPoints ?? 5) : 5}">
            </div>
          </div>
          <div class="ev-modal-actions">
            <button type="button" class="btn btn-outline" data-close>Hủy</button>
            <button type="submit" class="btn btn-primary">${old ? 'Lưu thay đổi' : 'Tạo sự kiện'}</button>
          </div>
        </form>
      </div>`, 720);

    qs('#eventImage').addEventListener('change', event => {
      const file = event.currentTarget.files[0];
      if (!file) return;
      if (file.size > 1_400_000) {
        event.currentTarget.value = '';
        showToast('Ảnh phải nhỏ hơn 1.4 MB.', true);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        coverData = String(reader.result);
        qs('#eventUploadHint').innerHTML = `<img id="eventPreview" src="${esc(coverData)}" alt="">`;
      };
      reader.onerror = () => showToast('Không thể đọc tệp ảnh.', true);
      reader.readAsDataURL(file);
    });

    qs('#eventForm').addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const startTime = String(formData.get('startTime'));
      const endTime = String(formData.get('endTime'));
      if (new Date(endTime) <= new Date(startTime)) {
        showToast('Thời gian kết thúc phải sau thời gian bắt đầu.', true);
        return;
      }
      const request = {
        name: String(formData.get('name')).trim(),
        description: String(formData.get('description')).trim(),
        location: String(formData.get('location')).trim(),
        organizerUnit: String(formData.get('organizerUnit')).trim(),
        organizerId: Number(formData.get('organizerId')),
        startTime,
        endTime,
        maxParticipants: Number(formData.get('maxParticipants')),
        trainingPoints: Math.max(0, Number(formData.get('trainingPoints')) || 0),
        coverData: coverData || null
      };
      const submit = event.currentTarget.querySelector('button[type="submit"]');
      submit.disabled = true;
      window.SEMSAuth.api.adminRequest(old ? 'PUT' : 'POST',
        old ? `/admin/events/${old.id}` : '/admin/events', request).then(result => {
        submit.disabled = false;
        if (!result.ok) {
          showToast(result.message || 'Không thể lưu sự kiện.', true);
          return;
        }
        hideModal(modalId);
        showToast(old ? 'Đã cập nhật sự kiện.' : 'Đã tạo sự kiện.');
        return loadEvents();
      });
    });
  }

  function showDetails(id) {
    const event = eventById(id);
    if (!event) return;
    const image = event.coverData || FALLBACK_IMAGE;
    const status = statusOf(event);
    showModal(modalId, `
      ${modalHeader('Chi tiết sự kiện')}
      <div class="modal-body ev-modal-body">
        <img class="ev-img ev-detail-cover" src="${esc(image)}" alt="" ${IMG_ONERROR}>
        <span class="ev-status">${status}</span>
        <h2 class="ev-detail-title">${esc(event.title)}</h2>
        <p class="ev-detail-desc">${esc(event.description || '')}</p>
        <div class="ev-info-list">
          <div class="ev-info-row">${icon('clock')}<span>${esc(fmt(event.startTime))} – ${esc(fmt(event.endTime))}</span></div>
          <div class="ev-info-row">${icon('place')}<span>${esc(event.location || '')}</span></div>
          <div class="ev-info-row">${icon('unit')}<span>${esc(event.unit || '')}</span></div>
          <div class="ev-info-row">${icon('group')}<span>${event.registered} / ${event.capacity || '—'} sinh viên đăng ký</span></div>
          <div class="ev-info-row">${icon('info')}<span>Điểm rèn luyện: <b>+${event.trainingPoints ?? 0} điểm</b></span></div>
          <div class="ev-info-row"><span>Người phụ trách: ${esc(event.organizerName)}</span></div>
          ${event.statusReason ? `<div class="ev-info-row"><span>Lý do: ${esc(event.statusReason)}</span></div>` : ''}
        </div>
        <div class="ev-modal-actions">
          ${event.status === 'LOCKED' && !hasEnded(event) ? `<button type="button" class="btn btn-outline" data-event-action="edit" data-id="${event.id}">${icon('edit')}Sửa sự kiện</button>` : ''}
          <button type="button" class="btn btn-outline" data-close>Đóng</button>
        </div>
      </div>`);
  }

  function showAction(id, action) {
    const event = eventById(id);
    if (!event) return;
    const config = {
      lock: { status: 'LOCKED', title: 'Khóa sự kiện', prompt: 'Nhập lý do khóa sự kiện *', required: true },
      unlock: { status: 'PUBLISHED', title: 'Mở khóa sự kiện', prompt: 'Sự kiện sẽ được mở lại và cho phép hoạt động.', required: false },
      cancel: { status: 'CANCELLED', title: 'Hủy sự kiện', prompt: 'Nhập lý do hủy sự kiện *', required: true },
      delete: { title: 'Xóa sự kiện', prompt: 'Sự kiện sẽ bị ẩn khỏi danh sách quản trị.', required: false }
    }[action];
    if (!config) return;
    showModal(modalId, `
      ${modalHeader(config.title)}
      <div class="modal-body ev-modal-body">
        <p>${esc(event.title)}</p>
        <form id="eventActionForm" class="ev-form-stack">
          ${config.required
            ? `<div class="form-group"><label class="form-label" for="eventActionReason">${config.prompt}</label><textarea id="eventActionReason" class="form-control ev-textarea" name="reason" maxlength="255" required></textarea></div>`
            : `<p>${config.prompt}</p>`}
          <div class="ev-modal-actions">
            <button type="button" class="btn btn-outline" data-close>Quay lại</button>
            <button type="submit" class="btn ${action === 'delete' || action === 'cancel' ? 'btn-danger' : 'btn-primary'}">${config.title}</button>
          </div>
        </form>
      </div>`, 520);
    qs('#eventActionForm').addEventListener('submit', submitEvent => {
      submitEvent.preventDefault();
      const reason = new FormData(submitEvent.currentTarget).get('reason');
      const submit = submitEvent.currentTarget.querySelector('button[type="submit"]');
      submit.disabled = true;
      const request = action === 'delete'
        ? window.SEMSAuth.api.adminRequest('DELETE', `/admin/events/${event.id}`)
        : window.SEMSAuth.api.adminRequest('PATCH', `/admin/events/${event.id}/status`, {
          status: config.status,
          reason: reason ? String(reason).trim() : null
        });
      request.then(result => {
        submit.disabled = false;
        if (!result.ok) {
          showToast(result.message || 'Không thể cập nhật sự kiện.', true);
          return;
        }
        hideModal(modalId);
        showToast('Đã cập nhật trạng thái sự kiện.');
        return loadEvents();
      });
    });
  }

  qs('#btnCreateEvent').addEventListener('click', () => showForm());
  qs('#eventSearch').addEventListener('input', render);
  qs('#eventFilters').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    qsa('.ev-tab', qs('#eventFilters')).forEach(tab => tab.classList.toggle('active', tab === button));
    activeFilter = button.dataset.filter;
    slideTabs(qs('#eventFilters'));
    render();
  });
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-event-action]');
    if (!button) return;
    const { eventAction, id } = button.dataset;
    if (eventAction === 'view') showDetails(id);
    else if (eventAction === 'edit') showForm(Number(id));
    else showAction(Number(id), eventAction);
  });

  hydrateIcons();
  slideTabs(qs('#eventFilters'));
  Promise.all([loadOrganizers(), loadEvents()]);
});