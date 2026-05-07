/* ===== CHART MODULE (Vanilla Canvas) ===== */
const Chart = (() => {
  let canvas, ctx, data = [];

  const init = (canvasId) => {
    canvas = document.getElementById(canvasId);
    if (!canvas) return;
    ctx = canvas.getContext('2d');
  };

  const getColor = (varName) => {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(varName).trim();
  };

  const render = (weights) => {
    if (!ctx || !weights || weights.length === 0) {
      document.getElementById('chartEmpty').style.display = 'block';
      canvas.style.display = 'none';
      return;
    }

    document.getElementById('chartEmpty').style.display = 'none';
    canvas.style.display = 'block';

    data = [...weights].sort((a, b) => new Date(a.date) - new Date(b.date));

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    const W = rect.width - 48;
    const H = 220;

    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    draw(W, H);
  };

  const draw = (W, H) => {
    ctx.clearRect(0, 0, W, H);

    const PAD = { top: 16, right: 16, bottom: 40, left: 44 };
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;

    const vals = data.map(d => d.weight);
    const minV = Math.min(...vals) - 1;
    const maxV = Math.max(...vals) + 1;
    const range = maxV - minV || 1;

    const x = (i) => PAD.left + (i / (data.length - 1 || 1)) * plotW;
    const y = (v) => PAD.top + plotH - ((v - minV) / range) * plotH;

    // Theme colors
    const accent = getColor('--accent');
    const textMuted = getColor('--text-muted');
    const border = getColor('--border');
    const green = getColor('--green');

    // Grid lines
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const v = minV + (range / steps) * i;
      const yPos = y(v);
      ctx.beginPath();
      ctx.moveTo(PAD.left, yPos);
      ctx.lineTo(W - PAD.right, yPos);
      ctx.stroke();

      // Y labels
      ctx.fillStyle = textMuted;
      ctx.font = '11px DM Sans, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(v.toFixed(1), PAD.left - 6, yPos + 4);
    }
    ctx.setLineDash([]);

    if (data.length < 2) {
      // Single point
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(x(0), y(data[0].weight), 6, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Gradient fill
    const grad = ctx.createLinearGradient(0, PAD.top, 0, H - PAD.bottom);
    grad.addColorStop(0, 'rgba(124,107,255,0.25)');
    grad.addColorStop(1, 'rgba(124,107,255,0)');

    ctx.beginPath();
    ctx.moveTo(x(0), y(data[0].weight));
    for (let i = 1; i < data.length; i++) {
      const x0 = x(i - 1), y0 = y(data[i-1].weight);
      const x1 = x(i), y1 = y(data[i].weight);
      const cpx = (x0 + x1) / 2;
      ctx.bezierCurveTo(cpx, y0, cpx, y1, x1, y1);
    }
    ctx.lineTo(x(data.length - 1), H - PAD.bottom);
    ctx.lineTo(x(0), H - PAD.bottom);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(x(0), y(data[0].weight));
    for (let i = 1; i < data.length; i++) {
      const x0 = x(i - 1), y0 = y(data[i-1].weight);
      const x1 = x(i), y1 = y(data[i].weight);
      const cpx = (x0 + x1) / 2;
      ctx.bezierCurveTo(cpx, y0, cpx, y1, x1, y1);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots + X labels
    data.forEach((d, i) => {
      const px = x(i), py = y(d.weight);

      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = getColor('--bg-secondary');
      ctx.lineWidth = 2;
      ctx.stroke();

      // X label (every N points to avoid crowding)
      if (data.length <= 10 || i % Math.ceil(data.length / 8) === 0 || i === data.length - 1) {
        const date = new Date(d.date);
        const label = `${date.getDate()}/${date.getMonth()+1}`;
        ctx.fillStyle = textMuted;
        ctx.font = '10px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, px, H - PAD.bottom + 16);
      }
    });
  };

  return { init, render };
})();
