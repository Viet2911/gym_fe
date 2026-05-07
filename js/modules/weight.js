/* ===== WEIGHT MODULE ===== */
const WeightModule = (() => {
  let entries = [];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const render = () => {
    const container = document.getElementById('weightList');
    if (entries.length === 0) {
      container.innerHTML = '<div class="empty-state">Chưa có dữ liệu cân nặng ⚖️</div>';
      document.getElementById('chartEmpty').style.display = 'block';
      document.getElementById('weightChart').style.display = 'none';
      document.getElementById('weightMeta').textContent = '-- kg hiện tại';
      return;
    }

    const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
    const latest = sorted[0];

    document.getElementById('weightMeta').textContent =
      `${latest.weight} kg hiện tại`;

    container.innerHTML = sorted.map((entry, idx) => {
      const prev = sorted[idx + 1];
      let diffHtml = '';
      if (prev) {
        const diff = entry.weight - prev.weight;
        const sign = diff > 0 ? '+' : '';
        const cls = diff > 0 ? 'up' : diff < 0 ? 'down' : 'same';
        const arrow = diff > 0 ? '↑' : diff < 0 ? '↓' : '—';
        diffHtml = `<div class="weight-diff ${cls}">${arrow} ${sign}${diff.toFixed(1)}</div>`;
      }

      return `
        <div class="weight-item" data-id="${entry.id}">
          <div class="weight-value">${entry.weight}<span class="weight-kg"> kg</span></div>
          <div class="weight-info">
            <div class="weight-date">${formatDate(entry.date)}</div>
            ${entry.note ? `<div class="weight-note">${escHtml(entry.note)}</div>` : ''}
          </div>
          ${diffHtml}
          <div class="item-actions">
            <button class="action-btn delete" data-id="${entry.id}" title="Xoá">✕</button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', () => deleteEntry(btn.dataset.id));
    });

    // Render chart
    Chart.render(sorted.slice().reverse());
  };

  const load = async () => {
    document.getElementById('weightList').innerHTML =
      '<div class="loading-state"><div class="spinner"></div><span>Đang tải...</span></div>';
    try {
      const res = await API.getWeights();
      entries = res.data || [];
      render();
    } catch (err) {
      document.getElementById('weightList').innerHTML =
        `<div class="empty-state">⚠ ${err.message}</div>`;
    }
  };

  const openAdd = () => {
    document.getElementById('weightValue').value = '';
    document.getElementById('weightNote').value = '';
    document.getElementById('weightDate').value = new Date().toISOString().split('T')[0];
    Modal.open('weightModal');
    setTimeout(() => document.getElementById('weightValue').focus(), 100);
  };

  const save = async () => {
    const val = parseFloat(document.getElementById('weightValue').value);
    if (!val || val < 30 || val > 300) {
      Toast.warn('Vui lòng nhập cân nặng hợp lệ (30-300 kg)');
      return;
    }

    const saveBtn = document.getElementById('saveWeightBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Đang lưu...';

    try {
      const entry = {
        id: Date.now().toString(),
        weight: val,
        note: document.getElementById('weightNote').value.trim(),
        date: document.getElementById('weightDate').value,
      };

      await API.addWeight(entry);
      entries.unshift(entry);
      render();
      Modal.close();
      Toast.success(`Đã lưu cân nặng: ${val} kg`);
      Dashboard.refresh();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Lưu';
    }
  };

  const deleteEntry = async (id) => {
    const ok = await Modal.confirm('Xoá dữ liệu?', 'Cân nặng này sẽ bị xoá vĩnh viễn.');
    if (!ok) return;
    try {
      await API.deleteWeight(id);
      entries = entries.filter(e => e.id !== id);
      render();
      Toast.success('Đã xoá');
      Dashboard.refresh();
    } catch (err) {
      Toast.error(err.message);
    }
  };

  const init = () => {
    Chart.init('weightChart');
    document.getElementById('addWeightBtn').addEventListener('click', openAdd);
    document.getElementById('saveWeightBtn').addEventListener('click', save);
  };

  return {
    init,
    load,
    getEntries: () => entries,
    getLatest: () => {
      if (entries.length === 0) return null;
      return [...entries].sort((a, b) => b.date.localeCompare(a.date))[0];
    },
  };
})();
