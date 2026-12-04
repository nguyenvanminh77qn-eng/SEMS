(function () {
  'use strict';

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderLayout() {
    const host = document.getElementById('sems-layout');
    const main = document.querySelector('main.main-content');
    if (!host || !main) return;

    const routes = window.SEMS_NAVIGATION || [];
    const currentPage = document.body.dataset.semsPage || '';
    const userName = getCurrentUserName();
    const navItems = routes.map((route) => `
      <div class="nav-item">
        <a href="${escapeHtml(route.file)}" class="nav-link${route.page === currentPage ? ' active' : ''}"${route.page === currentPage ? ' aria-current="page"' : ''}>
          ${escapeHtml(route.label)}
        </a>
      </div>
    `).join('');

    host.innerHTML = `
      <header class="mobile-topbar">
        <div class="brand-title">SEMS Admin</div>
        <button class="menu-toggle-btn" id="menuToggle" aria-label="Mở menu" aria-expanded="false">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </header>
      <div class="sidebar-overlay" id="sidebarOverlay"></div>
      <div class="app-container">
        <aside class="sidebar" id="sidebar">
          <div>
            <div class="sidebar-header"><div class="brand-title">SEMS Admin</div></div>
            <nav class="sidebar-nav" aria-label="Điều hướng chính">${navItems}</nav>
          </div>
          <div class="sidebar-footer">
            <div class="user-profile-widget">
              <div class="avatar-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <span class="user-name">${escapeHtml(userName)}</span>
            </div>
            <button type="button" class="sidebar-logout-button" data-admin-logout>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M10 17l5-5-5-5"></path>
                <path d="M15 12H3"></path>
                <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"></path>
              </svg>
              <span>Đăng xuất</span>
            </button>
            <a href="../auth/profile.html" class="account-settings-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <span>Cài đặt tài khoản</span>
            </a>
          </div>
        </aside>
      </div>
    `;

    const app = host.querySelector('.app-container');
    app.appendChild(main);

    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    host.querySelector('[data-admin-logout]').addEventListener('click', () => {
      window.SEMSAuth.logout('../auth/login.html');
    });

    function closeMenu() {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    menuToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('open');
      overlay.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    overlay.addEventListener('click', closeMenu);
    document.body.classList.add('sems-layout-ready');
  }

  function getCurrentUserName() {
    const stores = [sessionStorage, localStorage];
    for (const store of stores) {
      try {
        const session = JSON.parse(store.getItem('sems_session'));
        const users = JSON.parse(localStorage.getItem('sems_users')) || [];
        const user = Array.isArray(users) && session
          ? users.find(item => item.id === session.id)
          : null;
        if (user && user.fullname) return user.fullname;
      } catch (error) {
        console.warn('Không thể tải tên tài khoản đang đăng nhập', error);
      }
    }
    return 'Quản trị viên';
  }

  function showAdminToast(message, type) {
    let container = document.getElementById('semsAdminToasts');
    if (!container) {
      container = document.createElement('div');
      container.id = 'semsAdminToasts';
      container.className = 'sems-admin-toasts';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-relevant', 'additions');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const kind = type === 'error' ? 'error' : 'success';
    toast.className = `sems-admin-toast ${kind}`;
    toast.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    const text = document.createElement('span');
    text.textContent = String(message);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'sems-admin-toast-close';
    close.setAttribute('aria-label', 'Đóng thông báo');
    close.textContent = '\u00d7';
    toast.append(text, close);
    container.appendChild(toast);

    let timer;
    const dismiss = () => {
      clearTimeout(timer);
      toast.classList.add('is-leaving');
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
      setTimeout(() => toast.remove(), 350);
    };
    close.addEventListener('click', dismiss);
    timer = setTimeout(dismiss, kind === 'error' ? 6000 : 4000);
    while (container.children.length > 4) container.firstElementChild.remove();
  }

  window.SEMSAdminToast = showAdminToast;
  renderLayout();
})();
