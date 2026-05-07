/* ===== TIMELINE MODULE ===== */
const TimelineModule = (() => {
  let items = [];
  let currentFilter = 'all';
  let editingId = null;
  let pendingImageFile = null;
  let pendingImageUrl = null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const getBadgeClass = (type) => {
    const map = { work: 'badge-work', gym: 'badge-gym', personal: 'badge-personal' };
    return map[type] || 'badge-personal';
  };

  const getDotClass = (type) => type || 'personal';

  const renderItem = (item) => {
    const div = document.createElement('div');
    div.className = 'timeline-item';
    div.dataset.id = item.id;

    div.innerHTML = `
      <div class="timeline-dot ${getDotClass(item.type)}"></div>
      <div class="timeline-card">
        <div class="timeline-card-header">
          <div class="timeline-card-left">
            <span class="type-badge ${getBadgeClass(item.type)}">${item.type || 'personal'}</span>
            <span class="timeline-card-title">${escHtml(item.title)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
            <span class="timeline-date">${formatDate(item.date)}</span>
            <div class="item-actions">
              <button class="action-btn edit" title="Sửa">✎</button>
              <button class="action-btn delete" title="Xoá">✕</button>
            </div>
          </div>
        </div>
        ${item.content || item.imageUrl ? `
        <div class="timeline-card-body">
          ${item.content ? `<div class="timeline-card-content">${escHtml(item.content)}</div>` : ''}
          ${item.imageUrl ? `<img class="timeline-card-image" src="${item.imageUrl}" alt="" loading="lazy" />` : ''}
        </div>` : ''}
      </div>
    `;

    div.querySelector('.edit').addEventListener('click', () => openEdit(item));
    div.querySelector('.delete').addEventListener('click', () => deleteItem(item.id));

    return div;
  };

  const render = () => {
    const list = document.getElementById('timelineList');
    const filtered = currentFilter === 'all'
      ? items
      : items.filter(i => i.type === currentFilter);

    if (filtered.length === 0) {
      list.innerHTML = '<div class="empty-state">Chưa có dữ liệu timeline 📝</div>';
      return;
    }

    list.innerHTML = '';
    const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
    sorted.forEach(item => list.appendChild(renderItem(item)));
  };

  const load = async () => {
    document.getElementById('timelineList').innerHTML =
      '<div class="loading-state"><div class="spinner"></div><span>Đang tải...</span></div>';
    try {
      const res = await API.getTimeline();
      items = res.data || [];
      render();
    } catch (err) {
      document.getElementById('timelineList').innerHTML =
        `<div class="empty-state">⚠ ${err.message}</div>`;
    }
  };

  const openAdd = () => {
    editingId = null;
    pendingImageFile = null;
    pendingImageUrl = null;

    document.getElementById('timelineModalTitle').textContent = 'Thêm Timeline';
    document.getElementById('tlId').value = '';
    document.getElementById('tlTitle').value = '';
    document.getElementById('tlContent').value = '';
    document.getElementById('tlDate').value = new Date().toISOString().slice(0, 16);
    document.getElementById('uploadPreview').style.display = 'none';
    document.getElementById('uploadPlaceholder').style.display = 'flex';

    document.querySelectorAll('.tag-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tag === 'work');
    });

    Modal.open('timelineModal');
    document.getElementById('tlTitle').focus();
  };

  const openEdit = (item) => {
    editingId = item.id;
    pendingImageFile = null;
    pendingImageUrl = item.imageUrl || null;

    document.getElementById('timelineModalTitle').textContent = 'Sửa Timeline';
    document.getElementById('tlId').value = item.id;
    document.getElementById('tlTitle').value = item.title;
    document.getElementById('tlContent').value = item.content || '';
    document.getElementById('tlDate').value = item.date
      ? new Date(item.date).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16);

    if (item.imageUrl) {
      document.getElementById('uploadPreview').src = item.imageUrl;
      document.getElementById('uploadPreview').style.display = 'block';
      document.getElementById('uploadPlaceholder').style.display = 'none';
    } else {
      document.getElementById('uploadPreview').style.display = 'none';
      document.getElementById('uploadPlaceholder').style.display = 'flex';
    }

    document.querySelectorAll('.tag-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tag === (item.type || 'work'));
    });

    Modal.open('timelineModal');
  };

  const save = async () => {
    const title = document.getElementById('tlTitle').value.trim();
    if (!title) { Toast.warn('Vui lòng nhập tiêu đề'); return; }

    const activeTag = document.querySelector('.tag-btn.active');
    const type = activeTag ? activeTag.dataset.tag : 'work';

    const saveBtn = document.getElementById('saveTimelineBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Đang lưu...';

    try {
      let imageUrl = pendingImageUrl;

      // Upload image if new file selected
      if (pendingImageFile) {
        Toast.info('Đang upload ảnh...');
        imageUrl = await Cloudinary.upload(pendingImageFile, (pct) => {
          saveBtn.textContent = `Upload ${pct}%...`;
        });
      }

      const item = {
        id: editingId || Date.now().toString(),
        title,
        type,
        content: document.getElementById('tlContent').value.trim(),
        imageUrl: imageUrl || '',
        date: document.getElementById('tlDate').value
          ? new Date(document.getElementById('tlDate').value).toISOString()
          : new Date().toISOString(),
      };

      if (editingId) {
        await API.updateTimeline(item);
        const idx = items.findIndex(i => i.id === editingId);
        if (idx !== -1) items[idx] = item;
        Toast.success('Đã cập nhật timeline');
      } else {
        await API.addTimeline(item);
        items.unshift(item);
        Toast.success('Đã thêm timeline mới');
      }

      render();
      Modal.close();
      Dashboard.refresh();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Lưu';
    }
  };

  const deleteItem = async (id) => {
    const ok = await Modal.confirm('Xoá timeline?', 'Timeline này sẽ bị xoá vĩnh viễn.');
    if (!ok) return;
    try {
      await API.deleteTimeline(id);
      items = items.filter(i => i.id !== id);
      render();
      Toast.success('Đã xoá');
      Dashboard.refresh();
    } catch (err) {
      Toast.error(err.message);
    }
  };

  const setupImageUpload = () => {
    const zone = document.getElementById('uploadZone');
    const input = document.getElementById('imageFile');
    const preview = document.getElementById('uploadPreview');
    const placeholder = document.getElementById('uploadPlaceholder');

    const handleFile = (file) => {
      try {
        Cloudinary.validate(file);
        pendingImageFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
          preview.src = e.target.result;
          preview.style.display = 'block';
          placeholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
      } catch (err) {
        Toast.error(err.message);
      }
    };

    zone.addEventListener('click', () => input.click());
    input.addEventListener('change', (e) => {
      if (e.target.files[0]) handleFile(e.target.files[0]);
    });

    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
  };

  const init = () => {
    document.getElementById('addTimelineBtn').addEventListener('click', openAdd);
    document.getElementById('saveTimelineBtn').addEventListener('click', save);

    // Tag selection
    document.querySelectorAll('.tag-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Filter
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
      });
    });

    setupImageUpload();
  };

  const escHtml = (str) => {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  };

  return { init, load, getItems: () => items };
})();

// Tiny escHtml for other modules (module-scoped above, exposing globally)
const escHtml = (str) => {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
};
