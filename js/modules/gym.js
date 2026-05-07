/* ===== GYM MODULE ===== */
const GymModule = (() => {
  let logs = [];
  let timerInterval = null;
  let activeSession = null;

  const WORKOUT_TYPES = ['Push', 'Pull', 'Legs', 'Cardio'];
  const BADGE_CLASSES = {
    Push: 'badge-push', Pull: 'badge-pull',
    Legs: 'badge-legs', Cardio: 'badge-cardio'
  };

  const formatDuration = (ms) => {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${sec}s`;
  };

  const formatTimer = (ms) => {
    const s = Math.floor(ms / 1000);
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateShort = (dateStr) => {
    if (!dateStr) return {};
    const d = new Date(dateStr);
    return {
      day: d.getDate(),
      month: d.toLocaleDateString('vi-VN', { month: 'short' }),
      full: d.toLocaleDateString('vi-VN')
    };
  };

  // ---- SESSION MANAGEMENT ----
  const startSession = (type) => {
    if (activeSession) {
      Toast.warn('Đã có buổi tập đang diễn ra!');
      return;
    }

    activeSession = {
      type,
      checkinTime: new Date().toISOString(),
      startMs: Date.now(),
    };
    Config.saveSession(activeSession);

    updateSessionUI(true);
    startTimer();
    Toast.success(`Bắt đầu buổi tập ${type} 💪`);
  };

  const checkout = async () => {
    if (!activeSession) return;

    const checkoutTime = new Date().toISOString();
    const duration = Date.now() - activeSession.startMs;

    const log = {
      id: Date.now().toString(),
      type: activeSession.type,
      checkinTime: activeSession.checkinTime,
      checkoutTime,
      duration: Math.floor(duration / 1000 / 60), // minutes
      date: activeSession.checkinTime.split('T')[0],
    };

    try {
      await API.addGymLog(log);
      logs.unshift(log);
      stopTimer();
      activeSession = null;
      Config.clearSession();
      updateSessionUI(false);
      renderHistory();
      updateStreakUI();
      Dashboard.refresh();
      Toast.success(`Hoàn thành buổi tập! Thời gian: ${formatDuration(duration)} 🎉`);
    } catch (err) {
      Toast.error(err.message);
    }
  };

  const startTimer = () => {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (!activeSession) return;
      const elapsed = Date.now() - activeSession.startMs;
      document.getElementById('sessionTimer').textContent = formatTimer(elapsed);
    }, 1000);
  };

  const stopTimer = () => {
    clearInterval(timerInterval);
    timerInterval = null;
  };

  const updateSessionUI = (active) => {
    const sessionEl = document.getElementById('currentSession');
    const checkinBtn = document.getElementById('gymCheckinBtn');

    if (active && activeSession) {
      sessionEl.style.display = 'block';
      document.getElementById('sessionType').textContent = `${activeSession.type} Workout`;
      document.getElementById('sessionStartTime').textContent =
        `Bắt đầu lúc ${formatTime(activeSession.checkinTime)}`;
      checkinBtn.textContent = 'Đang tập...';
      checkinBtn.disabled = true;
    } else {
      sessionEl.style.display = 'none';
      checkinBtn.textContent = 'Check-in';
      checkinBtn.disabled = false;
    }

    // Dashboard quick checkin
    const statusDot = document.getElementById('checkinStatus')?.querySelector('.status-dot');
    const statusText = document.getElementById('statusText');
    const quickBtn = document.getElementById('quickCheckinBtn');

    if (active && activeSession && statusDot) {
      statusDot.className = 'status-dot active';
      if (statusText) statusText.textContent = `Đang tập ${activeSession.type}`;
      if (quickBtn) { quickBtn.textContent = 'Checkout'; quickBtn.className = 'btn btn-checkout'; }
    } else if (statusDot) {
      statusDot.className = 'status-dot idle';
      const todayLog = getTodayLog();
      if (statusText) {
        statusText.textContent = todayLog
          ? `Đã tập hôm nay • ${formatDuration(todayLog.duration * 60 * 1000)}`
          : 'Chưa check-in hôm nay';
      }
      if (quickBtn) { quickBtn.textContent = 'Check-in'; quickBtn.className = 'btn btn-checkin'; }
    }
  };

  // ---- STREAK ----
  const calcStreak = () => {
    if (logs.length === 0) return 0;
    const days = [...new Set(logs.map(l => l.date))].sort((a, b) => b.localeCompare(a));
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (days[0] !== today && days[0] !== yesterday) return 0;

    let streak = 1;
    for (let i = 0; i < days.length - 1; i++) {
      const d1 = new Date(days[i]);
      const d2 = new Date(days[i + 1]);
      const diff = (d1 - d2) / 86400000;
      if (diff === 1) streak++;
      else break;
    }
    return streak;
  };

  const getTodayLog = () => {
    const today = new Date().toISOString().split('T')[0];
    return logs.find(l => l.date === today);
  };

  const updateStreakUI = () => {
    const streak = calcStreak();
    document.getElementById('streakNum').textContent = streak;
    renderStreakWeeks();
  };

  const renderStreakWeeks = () => {
    const container = document.getElementById('streakWeeks');
    if (!container) return;

    const today = new Date();
    const days = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }

    const doneSet = new Set(logs.map(l => l.date));
    const todayStr = today.toISOString().split('T')[0];

    container.innerHTML = days.map(d => {
      const dayNum = new Date(d).getDate();
      const isToday = d === todayStr;
      const isDone = doneSet.has(d);
      const cls = isToday ? 'today' : isDone ? 'done' : 'miss';
      return `<div class="streak-day ${cls}" title="${d}">${dayNum}</div>`;
    }).join('');
  };

  // ---- RENDER ----
  const renderHistory = () => {
    const container = document.getElementById('gymHistory');
    if (logs.length === 0) {
      container.innerHTML = '<div class="empty-state">Chưa có buổi tập nào 🏋️</div>';
      return;
    }

    const sorted = [...logs].sort((a, b) =>
      new Date(b.checkinTime) - new Date(a.checkinTime)
    );

    container.innerHTML = sorted.map(log => {
      const date = formatDateShort(log.checkinTime);
      const dur = formatDuration(log.duration * 60 * 1000);
      const badge = BADGE_CLASSES[log.type] || 'badge-cardio';
      return `
        <div class="gym-item" data-id="${log.id}">
          <div class="gym-date-block">
            <div class="gym-day">${date.day}</div>
            <div class="gym-month">${date.month}</div>
          </div>
          <div class="gym-info">
            <div class="gym-item-header">
              <span class="workout-badge ${badge}">${log.type}</span>
            </div>
            <div class="gym-times">${formatTime(log.checkinTime)} → ${formatTime(log.checkoutTime)}</div>
          </div>
          <div class="gym-duration">${dur}</div>
          <div class="item-actions">
            <button class="action-btn delete" data-id="${log.id}" title="Xoá">✕</button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', () => deleteLog(btn.dataset.id));
    });
  };

  const deleteLog = async (id) => {
    const ok = await Modal.confirm('Xoá buổi tập?', 'Dữ liệu buổi tập sẽ bị xoá vĩnh viễn.');
    if (!ok) return;
    try {
      await API.deleteGymLog(id);
      logs = logs.filter(l => l.id !== id);
      renderHistory();
      updateStreakUI();
      Dashboard.refresh();
      Toast.success('Đã xoá buổi tập');
    } catch (err) {
      Toast.error(err.message);
    }
  };

  const openCheckinModal = () => {
    if (activeSession) {
      checkout();
      return;
    }
    // Show workout type selector via quick modal approach
    const type = prompt('Chọn loại tập:\n1. Push\n2. Pull\n3. Legs\n4. Cardio\nNhập số (1-4):');
    const types = { '1': 'Push', '2': 'Pull', '3': 'Legs', '4': 'Cardio' };
    if (type && types[type]) startSession(types[type]);
  };

  const load = async () => {
    document.getElementById('gymHistory').innerHTML =
      '<div class="loading-state"><div class="spinner"></div><span>Đang tải...</span></div>';
    try {
      const res = await API.getGymLogs();
      logs = res.data || [];
      renderHistory();
      updateStreakUI();
    } catch (err) {
      document.getElementById('gymHistory').innerHTML =
        `<div class="empty-state">⚠ ${err.message}</div>`;
    }
  };

  const restoreSession = () => {
    const saved = Config.getSession();
    if (saved) {
      activeSession = { ...saved, startMs: new Date(saved.checkinTime).getTime() };
      updateSessionUI(true);
      startTimer();
    }
  };

  const init = () => {
    document.getElementById('gymCheckinBtn').addEventListener('click', () => {
      if (activeSession) checkout();
      else {
        Modal.open('gymWorkoutModal');
        // Fallback: pick via quick select
        const t = document.getElementById('quickWorkoutType')?.value || 'Push';
        startSession(t);
      }
    });

    document.getElementById('checkoutBtn').addEventListener('click', checkout);

    // Dashboard quick checkin
    document.getElementById('quickCheckinBtn')?.addEventListener('click', () => {
      if (activeSession) {
        checkout();
      } else {
        const t = document.getElementById('quickWorkoutType').value;
        startSession(t);
      }
    });

    restoreSession();
  };

  return {
    init,
    load,
    getLogs: () => logs,
    calcStreak,
    getTotalMinutes: () => logs.reduce((sum, l) => sum + (l.duration || 0), 0),
    getActiveSession: () => activeSession,
  };
})();
