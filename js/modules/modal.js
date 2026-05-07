/* ===== MODAL MODULE ===== */
const Modal = (() => {
  const overlay = document.getElementById('modalOverlay');
  let currentModal = null;

  const open = (modalId) => {
    if (currentModal) close();
    const modal = document.getElementById(modalId);
    if (!modal) return;

    overlay.classList.add('active');
    modal.classList.add('visible');
    currentModal = modalId;

    // Trap scroll
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    if (!currentModal) return;
    const modal = document.getElementById(currentModal);
    if (modal) modal.classList.remove('visible');
    overlay.classList.remove('active');
    currentModal = null;
    document.body.style.overflow = '';
  };

  const confirm = (title, msg) => {
    return new Promise((resolve) => {
      document.getElementById('confirmTitle').textContent = title;
      document.getElementById('confirmMsg').textContent = msg;
      open('confirmModal');

      const okBtn = document.getElementById('confirmOkBtn');
      const cleanup = () => {
        okBtn.removeEventListener('click', onOk);
        document.querySelector('[data-modal="confirmModal"]').removeEventListener('click', onCancel);
        close();
      };

      const onOk = () => { cleanup(); resolve(true); };
      const onCancel = () => { cleanup(); resolve(false); };

      okBtn.addEventListener('click', onOk, { once: true });
      // We'll handle cancel via overlay/close buttons
    });
  };

  // Close on overlay click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // Close buttons
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal]');
    if (btn) {
      const target = btn.dataset.modal;
      if (currentModal === target) close();
    }
  });

  // ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  return { open, close, confirm };
})();
