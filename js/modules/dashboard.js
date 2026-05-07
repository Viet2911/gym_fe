/* ===== DASHBOARD MODULE ===== */
const Dashboard = (() => {
  const formatHours = (minutes) => {
    const h = (minutes / 60).toFixed(1);
    return h;
  };

  const refresh = () => {
    // Update date
    const dateEl = document.querySelector('#dashDate span');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('vi-VN', {
        weekday: 'long', day: 'numeric', month: 'long'
      });
    }

    // Stats
    const logs = GymModule.getLogs();
    const streak = GymModule.calcStreak();
    const totalMin = GymModule.getTotalMinutes();
    const latestWeight = WeightModule.getLatest();
    const timelineItems = TimelineModule.getItems();

    document.getElementById('statStreak').textContent = streak;
    document.getElementById('statTotal').textContent = logs.length;
    document.getElementById('statHours').textContent = formatHours(totalMin);
    document.getElementById('statWeight').textContent = latestWeight
      ? latestWeight.weight
      : '--';

    // Recent timeline
    renderRecentTimeline(timelineItems);
  };

  const renderRecentTimeline = (items) => {
    const container = document.getElementById('recentTimeline');
    if (!container) return;

    const recent = [...items]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 4);

    if (recent.length === 0) {
      container.innerHTML = '<div class="empty-state">Chưa có dữ liệu</div>';
      return;
    }

    container.innerHTML = recent.map(item => {
      const d = new Date(item.date);
      const timeAgo = formatTimeAgo(d);
      return `
        <div class="recent-item">
          <div class="recent-dot"></div>
          <div class="recent-content">
            <div class="recent-title">${escHtml(item.title)}</div>
            <div class="recent-meta">${timeAgo} · ${item.type || 'personal'}</div>
          </div>
        </div>
      `;
    }).join('');
  };

  const formatTimeAgo = (date) => {
    const diff = Date.now() - date.getTime();
    const m = Math.floor(diff / 60000);
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (m < 1) return 'Vừa xong';
    if (m < 60) return `${m} phút trước`;
    if (h < 24) return `${h} giờ trước`;
    if (d < 30) return `${d} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const init = () => {
    // Refresh every minute
    setInterval(refresh, 60000);
  };

  return { init, refresh };
})();
