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

  function statusBadge(event) {
    const status = statusOf(event);
    return `<span class="ev-status ${SEMSEvents.statusClass(status)}">${status}</span>`;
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
      const isOff = event.status === 'LOCKED' || event.status === 'CANCELLED';
      return `
        <article class="ev-card ${isOff ? 'is-off' : ''}" data-event-action="view" data-id="${event.id}" tabindex="0" role="button" aria-label="Quản lý sự kiện ${esc(event.title)}">
          <img class="ev-img ev-card-img" src="${esc(image)}" alt="" loading="lazy" ${IMG_ONERROR}>
          <div class="ev-card-body">
            <div class="ev-card-top">${statusBadge(event)}</div>
            <h3>${esc(event.title)}</h3>
            ${SEMSEvents.infoRows({
              ...event,
              start: event.startTime,
              end: event.endTime,
              capacity: event.capacity || '—'
            })}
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
    return window.SEMSAuth.api.adminRequest('GET', '/admin/events/managers').then(result => {
      if (!result.ok) {
        showToast(result.message || 'Không thể tải danh sách sinh viên / người quản lý.', true);
        return false;
      }
      organizers = result.data || [];
      return true;
    });
  }

  function formatManagerLabel(user) {
    if (!user) return '';
    return user.studentCode ? `${user.fullName} (${user.studentCode})` : `${user.fullName} (${user.email})`;
  }

  function showForm(id = null) {
    const old = id ? eventById(id) : null;
    if (id && (!old || old.status !== 'LOCKED')) {
      showToast('Chỉ có thể chỉnh sửa sự kiện đang khóa.', true);
      return;
    }
    let coverData = old ? old.coverData : '';
    const initialUser = old && old.organizerId
      ? organizers.find(u => Number(u.id) === Number(old.organizerId))
      : null;
    let selectedManagerId = old && old.organizerId ? Number(old.organizerId) : null;
    let selectedManagerLabel = initialUser ? formatManagerLabel(initialUser) : (old ? (old.managerName || old.organizerName || '') : '');
    const studentManagers = organizers.filter(u => String(u.roles || '').split(',').includes('STUDENT'));
    const selectableManagers = studentManagers.length ? studentManagers : organizers;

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
            <label class="form-label" for="eventUnit">Khoa / đơn vị tổ chức</label>
            <input id="eventUnit" class="form-control" name="organizerUnit" maxlength="150" placeholder="VD: Khoa Công nghệ thông tin" value="${esc(old ? old.unit : '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="eventOrganizer">Người quản lý</label>
            <div class="ev-manager-combobox" id="managerCombobox">
              <input id="eventOrganizer" class="form-control" type="text" maxlength="150"
                     placeholder="Chọn sinh viên từ danh sách hoặc nhập tên người quản lý..."
                     role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="managerOptions"
                     autocomplete="off" value="${esc(selectedManagerLabel)}">
              <button type="button" class="ev-manager-toggle" id="managerToggle" aria-label="Hiện danh sách sinh viên" aria-expanded="false">▾</button>
              <div class="ev-manager-options" id="managerOptions" role="listbox" hidden></div>
            </div>
            <p class="ev-field-note">Có thể để trống 1 trong 2 trường (Khoa/đơn vị hoặc Người quản lý), nhưng cần có ít nhất 1 trường.</p>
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

    const managerInput = qs('#eventOrganizer');
    const managerOptionsEl = qs('#managerOptions');
    const managerToggle = qs('#managerToggle');
    const managerCombobox = qs('#managerCombobox');

    function normText(v) {
      return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase().trim();
    }

    function renderManagerOptions() {
      const q = normText(managerInput.value);
      const matches = selectableManagers.filter(u =>
        !q || normText(`${u.fullName} ${u.studentCode || ''} ${u.email || ''}`).includes(q)
      ).slice(0, 40);
      managerOptionsEl.replaceChildren();
      if (!matches.length) {
        const empty = document.createElement('div');
        empty.className = 'ev-manager-empty';
        empty.textContent = 'Không có sinh viên khớp — sẽ lưu theo tên bạn nhập tay.';
        managerOptionsEl.appendChild(empty);
        return;
      }
      matches.forEach(u => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ev-manager-option';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(selectedManagerId === Number(u.id)));
        btn.innerHTML = `<span>${esc(u.fullName)}</span><small>${esc(u.studentCode ? `MSSV: ${u.studentCode} · ${u.email}` : u.email)}</small>`;
        btn.addEventListener('click', () => {
          selectedManagerId = Number(u.id);
          selectedManagerLabel = formatManagerLabel(u);
          managerInput.value = selectedManagerLabel;
          closeManagerOptions();
        });
        managerOptionsEl.appendChild(btn);
      });
    }

    function openManagerOptions() {
      renderManagerOptions();
      managerOptionsEl.hidden = false;
      managerInput.setAttribute('aria-expanded', 'true');
      managerToggle.setAttribute('aria-expanded', 'true');
    }

    function closeManagerOptions() {
      managerOptionsEl.hidden = true;
      managerInput.setAttribute('aria-expanded', 'false');
      managerToggle.setAttribute('aria-expanded', 'false');
    }

    managerInput.addEventListener('focus', openManagerOptions);
    managerInput.addEventListener('input', () => {
      if (managerInput.value.trim() !== selectedManagerLabel) {
        selectedManagerId = null;
      }
      openManagerOptions();
    });
    managerToggle.addEventListener('click', () => {
      if (managerOptionsEl.hidden) { openManagerOptions(); managerInput.focus(); }
      else closeManagerOptions();
    });
    document.addEventListener('click', ev => {
      if (managerCombobox && !managerCombobox.contains(ev.target)) closeManagerOptions();
    });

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
      const organizerUnit = String(formData.get('organizerUnit') || '').trim();
      const rawManagerText = managerInput.value.trim();
      const organizerId = selectedManagerId && rawManagerText === selectedManagerLabel ? selectedManagerId : null;
      const managerName = organizerId ? null : (rawManagerText || null);
      if (!organizerUnit && !organizerId && !managerName) {
        showToast('Vui lòng nhập Khoa / đơn vị tổ chức hoặc Người quản lý.', true);
        return;
      }
      const request = {
        name: String(formData.get('name')).trim(),
        description: String(formData.get('description')).trim(),
        location: String(formData.get('location')).trim(),
        organizerUnit: organizerUnit || null,
        organizerId,
        managerName,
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
    const ended = hasEnded(event);
    const locked = event.status === 'LOCKED';
    const cancelled = event.status === 'CANCELLED';
    const reason = esc(event.statusReason || 'Không có');

    const button = (action, style, iconName, label) =>
      `<button type="button" class="btn ${style}" data-event-action="${action}" data-id="${event.id}">${icon(iconName)}${label}</button>`;

    showModal(modalId, `
      ${modalHeader('Chi tiết và quản lý')}
      <div class="modal-body ev-modal-body">
        ${cancelled ? `<div class="ev-banner danger">${icon('block')}<div><b>Sự kiện đã bị hủy.</b><br>Lý do: ${reason}</div></div>` : ''}
        ${locked ? `<div class="ev-banner warn">${icon('lock')}<div><b>Sự kiện đang bị khóa.</b><br>Lý do: ${reason}</div></div>` : ''}

        <div class="ev-detail-stack">
          <img class="ev-img ev-detail-cover" src="${esc(image)}" alt="" ${IMG_ONERROR}>

          <div class="ev-detail-intro">
            <div class="ev-detail-head">
              <h2 class="ev-detail-title">${esc(event.title)}</h2>
              ${statusBadge(event)}
            </div>
            <p class="ev-detail-desc">${esc(event.description || '')}</p>
          </div>

          <div class="ev-detail-grid">
            <div class="ev-detail-item">
              <small>Thời gian</small>
              <span>${esc(fmt(event.startTime))}</span>
              <span class="ev-detail-subline">${esc(fmt(event.endTime))}</span>
            </div>
            <div class="ev-detail-item">
              <small>Địa điểm tổ chức</small>
              <span>${esc(event.location || '')}</span>
            </div>
            <div class="ev-detail-item">
              <small>Đã đăng ký / Tối đa</small>
              <span><b>${event.registered}</b> / ${event.capacity || '—'} người</span>
              ${SEMSEvents.progressBar(event)}
            </div>
            <div class="ev-detail-item">
              <small>Đơn vị tổ chức</small>
              <span>${esc(event.unit || 'Chưa phân đơn vị')}</span>
            </div>
            <div class="ev-detail-item">
              <small>Điểm rèn luyện</small>
              <span>+${event.trainingPoints ?? 0} điểm</span>
            </div>
            <div class="ev-detail-item">
              <small>Người quản lý sự kiện</small>
              <span>${esc(event.organizerName || 'Chưa phân công')}</span>
            </div>
          </div>
        </div>

        <div class="ev-modal-actions left">
          ${locked && !ended ? button('edit', 'btn-primary', 'edit', 'Chỉnh sửa') : ''}
          ${!cancelled && !ended ? (locked
            ? button('unlock', 'btn-outline', 'unlock', 'Mở khóa')
            : button('lock', 'btn-warning', 'lock', 'Khóa sự kiện')) : ''}
          ${!cancelled && !ended ? button('cancel', 'btn-outline', 'block', 'Hủy sự kiện') : ''}
          ${canDelete(event) ? button('delete', 'btn-danger', 'delete', 'Xóa sự kiện') : ''}
        </div>
        ${!locked && !cancelled && !ended ? `<p class="ev-hint">${icon('info')} Hãy khóa sự kiện trước để hiện nút Chỉnh sửa.</p>` : ''}
      </div>`, 760);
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
    function handleEventAction(event) {
    const button = event.target.closest('[data-event-action]');
    if (!button) return;
    const { eventAction, id } = button.dataset;
    if (eventAction === 'view') showDetails(id);
    else if (eventAction === 'edit') showForm(Number(id));
    else showAction(Number(id), eventAction);
  }

  grid.addEventListener('click', handleEventAction);
  qs('#' + modalId).addEventListener('click', handleEventAction);

  grid.addEventListener('keydown', event => {
    if (!event.target.classList.contains('ev-card')) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    showDetails(event.target.dataset.id);
  });

  hydrateIcons();
  slideTabs(qs('#eventFilters'));
  Promise.all([loadOrganizers(), loadEvents()]).then(() => {
    const openId = new URLSearchParams(location.search).get('open');
    if (openId) showDetails(openId);
  });
});