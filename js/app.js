/* ===== MAIN APP ===== */
const App = (() => {
  let currentPage = 'dashboard';
  const loadedPages = new Set();

  // ---- NAVIGATION ----
  const navigate = (page) => {
    if (currentPage === page) return;

    // Update nav
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    // Update pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`)?.classList.add('active');

    currentPage = page;
    closeMobileSidebar();

    // Lazy load page data
    loadPage(page);
  };

  const loadPage = async (page) => {
    if (loadedPages.has(page)) {
      if (page === 'dashboard') Dashboard.refresh();
      return;
    }

    if (!Config.isConfigured()) {
      if (page !== 'dashboard') {
        Toast.warn('Vui lòng cấu hình API URL và Cloudinary trong Cài đặt ⚙');
      }
      loadedPages.add(page);
      Dashboard.refresh();
      return;
    }

    loadedPages.add(page);

    try {
      switch (page) {
        case 'timeline':
          await TimelineModule.load();
          break;
        case 'gym':
          await GymModule.load();
          break;
        case 'weight':
          await WeightModule.load();
          break;
        case 'dashboard':
          // Load all for dashboard stats
          await Promise.allSettled([
            TimelineModule.load(),
            GymModule.load(),
            WeightModule.load(),
          ]);
          loadedPages.add('timeline');
          loadedPages.add('gym');
          loadedPages.add('weight');
          Dashboard.refresh();
          break;
      }
    } catch (err) {
      Toast.error(`Lỗi tải dữ liệu: ${err.message}`);
    }
  };

  // ---- THEME ----
  const initTheme = () => {
    const theme = Config.getTheme();
    document.documentElement.dataset.theme = theme;

    document.getElementById('themeToggle').addEventListener('click', () => {
      const current = document.documentElement.dataset.theme;
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      Config.setTheme(next);
    });
  };

  // ---- CONFIG MODAL ----
  const initConfig = () => {
    document.getElementById('configBtn').addEventListener('click', () => {
      document.getElementById('cfgApiUrl').value = Config.getApiUrl();
      document.getElementById('cfgCloudName').value = Config.getCloudName();
      document.getElementById('cfgUploadPreset').value = Config.getUploadPreset();
      Modal.open('configModal');
    });

    document.getElementById('saveConfigBtn').addEventListener('click', () => {
      const url = document.getElementById('cfgApiUrl').value.trim();
      const cloud = document.getElementById('cfgCloudName').value.trim();
      const preset = document.getElementById('cfgUploadPreset').value.trim();

      if (!url) { Toast.warn('Vui lòng nhập API URL'); return; }
      if (!cloud) { Toast.warn('Vui lòng nhập Cloudinary Cloud Name'); return; }
      if (!preset) { Toast.warn('Vui lòng nhập Upload Preset'); return; }

      Config.setApiUrl(url);
      Config.setCloudName(cloud);
      Config.setUploadPreset(preset);

      // Reset loaded cache to force reload
      loadedPages.clear();

      Modal.close();
      Toast.success('Đã lưu cài đặt! Đang tải dữ liệu...');
      loadPage(currentPage);
    });
  };

  // ---- MOBILE SIDEBAR ----
  const closeMobileSidebar = () => {
    document.getElementById('sidebar').classList.remove('open');
    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) overlay.classList.remove('active');
  };

  const initMobileSidebar = () => {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebarOverlay';
    document.body.appendChild(overlay);

    document.getElementById('hamburger').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', closeMobileSidebar);
  };

  // ---- INIT ----
  const init = () => {
    initTheme();
    initConfig();
    initMobileSidebar();

    // Nav items
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.page));
    });

    // Init modules
    TimelineModule.init();
    GymModule.init();
    WeightModule.init();
    Dashboard.init();

    // Show welcome if not configured
    if (!Config.isConfigured()) {
      setTimeout(() => {
        Toast.info('Chào mừng! Vào ⚙ Cài đặt để kết nối với Google Sheets & Cloudinary.', 6000);
      }, 800);
    }

    // Load dashboard
    loadPage('dashboard');

    // Handle resize for chart
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (currentPage === 'weight') {
          Chart.render(WeightModule.getEntries());
        }
      }, 300);
    });
  };

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
