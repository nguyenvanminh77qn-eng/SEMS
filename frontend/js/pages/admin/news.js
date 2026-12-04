document.addEventListener('DOMContentLoaded', () => {
  const { qs, qsa, esc, fmtDate, icon, hydrateIcons, FALLBACK_IMAGE, showToast, showModal, hideModal, modalHeader } = SEMSEvents;
  const modalId = 'modalNews';
  let newsItems = [];
  let sortMode = 'new';

  function findNews(id) {
    return newsItems.find(item => Number(item.id) === Number(id));
  }

  function renderNews() {
    const query = qs('#newsSearch').value.trim().toLocaleLowerCase('vi');
    const items = newsItems
      .filter(item => item.title.toLocaleLowerCase('vi').includes(query))
      .sort((a, b) => sortMode === 'new' ? new Date(b.createdAt) - new Date(a.createdAt) : new Date(a.createdAt) - new Date(b.createdAt));
    qs('#newsList').innerHTML = items.map(item => `
      <article class="news-card">
        <img class="ev-img news-card-img" src="${esc(item.image || FALLBACK_IMAGE)}" alt="" data-open-news="${item.id}">
        <div>
          <span class="news-date">${fmtDate(item.createdAt)}</span>
          <h3 data-open-news="${item.id}">${esc(item.title)}</h3>
          <p class="news-snippet">${esc(item.body)}</p>
          <div class="news-actions">
            <button type="button" class="btn btn-outline" data-open-news="${item.id}">${icon('view')}Xem</button>
            <button type="button" class="btn btn-outline" data-edit-news="${item.id}">${icon('edit')}Sửa</button>
            <button type="button" class="btn btn-danger" data-delete-news="${item.id}">${icon('delete')}Xóa</button>
          </div>
        </div>
      </article>`).join('') || '<div class="ev-empty">Chưa có bài viết nào trong database.</div>';
    hydrateIcons();
  }

  function loadNews() {
    return window.SEMSAuth.api.adminRequest('GET', '/admin/news').then(result => {
      if (!result.ok) {
        showToast(result.message || 'Không thể tải bài viết.', true);
        return false;
      }
      newsItems = result.data || [];
      renderNews();
      return true;
    });
  }

  function showDetail(id) {
    const item = findNews(id);
    if (!item) return;
    showModal(modalId, `
      ${modalHeader('Chi tiết bài viết')}
      <div class="modal-body ev-modal-body">
        <img class="ev-img ev-detail-cover" src="${esc(item.image || FALLBACK_IMAGE)}" alt="">
        <p class="news-date" style="margin:16px 0 4px">Đăng ngày ${fmtDate(item.createdAt)}${item.updatedAt ? ` · Sửa ngày ${fmtDate(item.updatedAt)}` : ''}</p>
        <h2 class="ev-detail-title">${esc(item.title)}</h2>
        <p class="ev-detail-desc" style="margin-top:12px">${esc(item.body)}</p>
        <div class="ev-modal-actions left">
          <button type="button" class="btn btn-primary" data-edit-news="${item.id}">${icon('edit')}Chỉnh sửa</button>
          <button type="button" class="btn btn-danger" data-delete-news="${item.id}">${icon('delete')}Xóa bài viết</button>
        </div>
      </div>`);
  }

  function showForm(id = null) {
    const old = id ? findNews(id) : null;
    let coverData = old ? old.image || '' : '';
    showModal(modalId, `
      ${modalHeader(old ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới')}
      <div class="modal-body ev-modal-body news-modal-body">
        <form id="newsForm" class="ev-form-stack">
          <div class="form-group">
            <label class="form-label">Ảnh bài viết (tối đa 1.4 MB)</label>
            <label class="ev-upload news-upload" for="newsImage">
              <span id="newsUploadHint">${coverData ? `<img id="newsPreview" src="${esc(coverData)}">` : 'Chọn ảnh cho bài viết'}</span>
              <input id="newsImage" type="file" accept="image/*">
            </label>
          </div>
          <div class="form-group">
            <label class="form-label">Tiêu đề *</label>
            <input class="form-control" name="title" maxlength="255" required value="${esc(old ? old.title : '')}">
          </div>
          <div class="form-group">
            <label class="form-label">Nội dung *</label>
            <textarea class="form-control ev-textarea news-body-input" name="body" maxlength="10000" required>${esc(old ? old.body : '')}</textarea>
          </div>
          <div class="ev-modal-actions">
            <button type="button" class="btn btn-outline" data-close>Hủy</button>
            <button type="submit" class="btn btn-primary">${old ? 'Lưu thay đổi' : 'Đăng bài viết'}</button>
          </div>
        </form>
      </div>`, 580);

    qs('#newsImage').addEventListener('change', event => {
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
        qs('#newsUploadHint').innerHTML = `<img id="newsPreview" src="${esc(coverData)}">`;
      };
      reader.onerror = () => showToast('Không thể đọc tệp ảnh.', true);
      reader.readAsDataURL(file);
    });

    qs('#newsForm').addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const request = {
        title: String(formData.get('title') || '').trim(),
        content: String(formData.get('body') || '').trim(),
        coverData: coverData || null
      };
      const submit = event.currentTarget.querySelector('button[type="submit"]');
      submit.disabled = true;
      window.SEMSAuth.api.adminRequest(old ? 'PUT' : 'POST',
        old ? `/admin/news/${old.id}` : '/admin/news', request).then(result => {
        submit.disabled = false;
        if (!result.ok) {
          showToast(result.message || 'Không thể lưu bài viết.', true);
          return;
        }
        hideModal(modalId);
        showToast(old ? 'Đã cập nhật bài viết.' : 'Đã đăng bài viết.');
        return loadNews();
      });
    });
  }

  function confirmDelete(id) {
    const item = findNews(id);
    if (!item) return;
    showModal(modalId, `
      ${modalHeader('Xóa bài viết')}
      <div class="modal-body">
        <p class="ev-confirm-text">Bạn có chắc muốn xóa bài viết <b>${esc(item.title)}</b>?</p>
        <div class="ev-modal-actions">
          <button type="button" class="btn btn-outline" data-close>Hủy</button>
          <button type="button" class="btn btn-danger" id="confirmNewsDelete" data-id="${item.id}">Xóa bài viết</button>
        </div>
      </div>`, 520);
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-open-news], [data-edit-news], [data-delete-news], #confirmNewsDelete');
    if (!target) return;
    if (target.hasAttribute('data-open-news')) showDetail(target.dataset.openNews);
    else if (target.hasAttribute('data-edit-news')) showForm(target.dataset.editNews);
    else if (target.hasAttribute('data-delete-news')) confirmDelete(target.dataset.deleteNews);
    else {
      target.disabled = true;
      window.SEMSAuth.api.adminRequest('DELETE', `/admin/news/${target.dataset.id}`).then(result => {
        if (!result.ok) {
          target.disabled = false;
          showToast(result.message || 'Không thể xóa bài viết.', true);
          return;
        }
        hideModal(modalId);
        showToast('Đã xóa bài viết.');
        return loadNews();
      });
    }
  });

  qs('#btnCreateNews').addEventListener('click', () => showForm());
  qs('#newsSort').addEventListener('click', event => {
    const button = event.target.closest('[data-sort]');
    if (!button) return;
    sortMode = button.dataset.sort;
    qsa('.news-tab', qs('#newsSort')).forEach(tab => tab.classList.toggle('active', tab === button));
    renderNews();
  });
  qs('#newsSearch').addEventListener('input', renderNews);
  hydrateIcons();
  loadNews();
});
