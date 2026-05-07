/* ===== TOAST MODULE ===== */
const Toast = (() => {
  const container = () => document.getElementById('toastContainer');

  const icons = {
    success: '✓',
    error: '✕',
    info: '◎',
    warn: '⚠',
  };

  const show = (msg, type = 'info', duration = 3500) => {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-msg">${msg}</span>
    `;

    const dismiss = () => {
      el.classList.add('removing');
      setTimeout(() => el.remove(), 300);
    };

    el.addEventListener('click', dismiss);
    container().appendChild(el);
    setTimeout(dismiss, duration);

    return el;
  };

  return {
    success: (msg, d) => show(msg, 'success', d),
    error: (msg, d) => show(msg, 'error', d || 5000),
    info: (msg, d) => show(msg, 'info', d),
    warn: (msg, d) => show(msg, 'warn', d),
  };
})();
