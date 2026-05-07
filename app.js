// ============================================================================
// AI Evolution — The Computational Revolution
// Canvas charts (log scale, theme-aware) + theme toggle
// ============================================================================

// ---------- Theme toggle ----------
(function () {
  const root = document.documentElement;
  const btn = document.querySelector('[data-theme-toggle]');
  if (!btn) return;
  const moon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const sun = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  let mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', mode);
  const render = () => {
    btn.innerHTML = mode === 'dark' ? sun : moon;
    btn.setAttribute('aria-label', `Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`);
  };
  render();
  btn.addEventListener('click', () => {
    mode = mode === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', mode);
    render();
  });
})();

// ---------- Helpers ----------
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

// Log10 helpers
const log10 = (v) => Math.log(v) / Math.LN10;

function logScale(v, vMin, vMax, pxMin, pxMax) {
  const t = (log10(v) - log10(vMin)) / (log10(vMax) - log10(vMin));
  return pxMin + t * (pxMax - pxMin);
}

function linScale(v, vMin, vMax, pxMin, pxMax) {
  const t = (v - vMin) / (vMax - vMin);
  return pxMin + t * (pxMax - pxMin);
}

// Format big numbers (1e9 -> "1B", 1e25 -> "10²⁵")
function fmtSci(v) {
  if (v < 1000) return v.toString();
  const exp = Math.floor(log10(v));
  const supers = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
  const expStr = exp.toString().split('').map(d => supers[+d]).join('');
  const mant = v / Math.pow(10, exp);
  if (Math.abs(mant - 1) < 0.01) return `10${expStr}`;
  return `${mant.toFixed(0)}×10${expStr}`;
}

function fmtMoney(v) {
  if (v >= 1) return `$${v.toFixed(0)}`;
  if (v >= 0.1) return `$${v.toFixed(2)}`;
  return `$${v.toFixed(2)}`;
}

// ---------- Chart 1: Compute history (1950-2025, log FLOPs) ----------
// Source: Epoch AI compute over time
const computeData = [
  { year: 1950, flops: 1e3,  label: 'Theseus' },
  { year: 1957, flops: 7e5,  label: 'Perceptron' },
  { year: 1986, flops: 1e9,  label: null },
  { year: 1998, flops: 1e12, label: 'LeNet-5' },
  { year: 2012, flops: 4.7e17, label: 'AlexNet' },
  { year: 2015, flops: 8e18, label: null },
  { year: 2017, flops: 1e20, label: 'Transformer' },
  { year: 2018, flops: 1.5e21, label: null },
  { year: 2020, flops: 3.1e23, label: 'GPT-3' },
  { year: 2022, flops: 2e24, label: null },
  { year: 2023, flops: 2e25, label: 'GPT-4' },
  { year: 2024, flops: 5e25, label: null },
  { year: 2025, flops: 8e25, label: 'Frontier 2025' },
];

function drawComputeChart() {
  const canvas = document.getElementById('compute-chart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const isMobile = w < 520;
  const padL = isMobile ? 48 : 64;
  const padR = isMobile ? 16 : 80;
  const padT = 24;
  const padB = 40;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;

  const xMin = 1950, xMax = 2030;
  const yMin = 1e3, yMax = 1e27;

  const grid = cssVar('--color-border');
  const text = cssVar('--color-text-muted');
  const accent = cssVar('--color-compute') || cssVar('--color-primary');
  const fg = cssVar('--color-text');

  // Y log gridlines (every 3 decades)
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
  const supersC = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
  for (let e = 3; e <= 27; e += 3) {
    const y = logScale(Math.pow(10, e), yMin, yMax, y1, y0);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    const tens = Math.floor(e / 10), ones = e % 10;
    const expStr = (tens > 0 ? supersC[tens] : '') + supersC[ones];
    ctx.fillStyle = text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`10${expStr}`, x0 - 6, y);
  }

  // X axis years
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const years = isMobile ? [1960, 1980, 2000, 2020] : [1950, 1970, 1990, 2010, 2020, 2025];
  years.forEach(yr => {
    const x = linScale(yr, xMin, xMax, x0, x1);
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.strokeStyle = grid;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = text;
    ctx.fillText(yr.toString(), x, y1 + 6);
  });

  // Regime change shading: 2010 deep learning
  const xDL = linScale(2010, xMin, xMax, x0, x1);
  const xMod = linScale(2018, xMin, xMax, x0, x1);
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.06;
  ctx.fillRect(xDL, y0, x1 - xDL, y1 - y0);
  ctx.globalAlpha = 0.04;
  ctx.fillRect(xMod, y0, x1 - xMod, y1 - y0);
  ctx.globalAlpha = 1;

  // Connect line
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  computeData.forEach((d, i) => {
    const x = linScale(d.year, xMin, xMax, x0, x1);
    const y = logScale(d.flops, yMin, yMax, y1, y0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Points + labels
  computeData.forEach(d => {
    const x = linScale(d.year, xMin, xMax, x0, x1);
    const y = logScale(d.flops, yMin, yMax, y1, y0);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    // Pick which labels render. Drop a few on mobile to reduce overlap; GPT-4
    // and "Frontier 2025" sit nearly on top of each other in 2023-25, so on
    // mobile we keep only "GPT-4" and let the line carry the rest.
    const keep = isMobile
      ? new Set(['Perceptron', 'AlexNet', 'GPT-3', 'GPT-4'])
      : new Set(computeData.map(p => p.label).filter(Boolean));
    if (d.label && keep.has(d.label)) {
      ctx.fillStyle = fg;
      ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      // Custom offsets to avoid overlap at the top-right cluster.
      let dx = 8, dy = -8;
      if (d.label === 'GPT-4') { dx = -52; dy = 4; }
      else if (d.label === 'Frontier 2025') { dx = 8; dy = -4; }
      else if (d.label === 'GPT-3') { dx = 8; dy = 6; }
      ctx.fillText(d.label, x + dx, y + dy);
    }
  });

  // Era labels
  if (!isMobile) {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.7;
    ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Deep Learning Era →', xDL + 6, y0 + 14);
    ctx.fillText('Modern AI →', xMod + 6, y0 + 30);
    ctx.globalAlpha = 1;
  }

  // Y axis title
  ctx.save();
  ctx.translate(14, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = text;
  ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Training compute (FLOPs, log)', 0, 0);
  ctx.restore();
}

// ---------- Chart 2: Moore's Law ----------
const mooreData = [
  { year: 1971, t: 2300, label: '4004' },
  { year: 1978, t: 29000, label: null },
  { year: 1985, t: 275000, label: '386' },
  { year: 1993, t: 3.1e6, label: 'Pentium' },
  { year: 2000, t: 4.2e7, label: null },
  { year: 2006, t: 2.9e8, label: 'Core 2' },
  { year: 2012, t: 1.4e9, label: null },
  { year: 2017, t: 1.9e10, label: 'V100' },
  { year: 2020, t: 5.4e10, label: 'A100' },
  { year: 2022, t: 8e10, label: 'H100' },
  { year: 2024, t: 2.08e11, label: 'B200' },
  { year: 2025, t: 9.22e10, label: 'GB202' },
];

function drawMooreChart() {
  const canvas = document.getElementById('moore-chart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const isMobile = w < 480;
  const padL = isMobile ? 44 : 56;
  const padR = isMobile ? 12 : 24;
  const padT = 20;
  const padB = 32;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;

  const xMin = 1970, xMax = 2026;
  const yMin = 1e3, yMax = 1e12;

  const grid = cssVar('--color-border');
  const text = cssVar('--color-text-muted');
  const accent = cssVar('--color-compute') || cssVar('--color-primary');
  const fg = cssVar('--color-text');

  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  for (let e = 3; e <= 12; e += 3) {
    const y = logScale(Math.pow(10, e), yMin, yMax, y1, y0);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    const supers = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
    const tens = Math.floor(e / 10), ones = e % 10;
    const expStr = (tens > 0 ? supers[tens] : '') + supers[ones];
    ctx.fillStyle = text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`10${expStr}`, x0 - 6, y);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  [1980, 1995, 2010, 2025].forEach(yr => {
    const x = linScale(yr, xMin, xMax, x0, x1);
    ctx.fillStyle = text;
    ctx.fillText(yr.toString(), x, y1 + 4);
  });

  // Line
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  mooreData.forEach((d, i) => {
    const x = linScale(d.year, xMin, xMax, x0, x1);
    const y = logScale(d.t, yMin, yMax, y1, y0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // To avoid clutter at the top-right (V100/A100/H100/B200/GB202), we keep
  // only a couple of marquee labels in that cluster.
  const mooreLabelKeep = isMobile
    ? new Set(['4004', 'Pentium', 'H100', 'B200'])
    : new Set(['4004', '386', 'Pentium', 'Core 2', 'V100', 'H100', 'B200']);
  mooreData.forEach(d => {
    const x = linScale(d.year, xMin, xMax, x0, x1);
    const y = logScale(d.t, yMin, yMax, y1, y0);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    if (d.label && mooreLabelKeep.has(d.label)) {
      ctx.fillStyle = fg;
      ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
      // Last few crowd the right edge — render them above-right with a small
      // upward offset; earlier ones below-right.
      const above = ['V100', 'H100', 'B200'].includes(d.label);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.label, x + 6, above ? y - 8 : y + 10);
    }
  });

  ctx.save();
  ctx.translate(12, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = text;
  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Transistors (log)', 0, 0);
  ctx.restore();
}

// ---------- Chart 3: Huang's Law (GPU AI perf) ----------
// Single-GPU AI inference TFLOPS (FP16/INT8 normalized for trend)
const huangData = [
  { year: 2012, perf: 1, label: 'K20' },         // baseline
  { year: 2014, perf: 4, label: null },          // K80
  { year: 2016, perf: 21, label: 'P100' },
  { year: 2017, perf: 125, label: 'V100' },
  { year: 2020, perf: 624, label: 'A100' },
  { year: 2022, perf: 1979, label: 'H100' },
  { year: 2024, perf: 5000, label: 'B200' },
  { year: 2025, perf: 10000, label: 'GB200' },
];

function drawHuangChart() {
  const canvas = document.getElementById('huang-chart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const isMobile = w < 480;
  const padL = isMobile ? 44 : 56;
  const padR = isMobile ? 12 : 24;
  const padT = 20;
  const padB = 32;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;

  const xMin = 2012, xMax = 2026;
  const yMin = 1, yMax = 1e5;

  const grid = cssVar('--color-border');
  const text = cssVar('--color-text-muted');
  const accent = cssVar('--color-energy') || '#c9582b';
  const fg = cssVar('--color-text');

  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  for (let e = 0; e <= 5; e++) {
    const y = logScale(Math.pow(10, e), yMin, yMax, y1, y0);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    const supers = ['⁰','¹','²','³','⁴','⁵'];
    ctx.fillStyle = text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const lbl = e === 0 ? '1×' : `10${supers[e]}×`;
    ctx.fillText(lbl, x0 - 6, y);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  [2014, 2018, 2022, 2025].forEach(yr => {
    const x = linScale(yr, xMin, xMax, x0, x1);
    ctx.fillStyle = text;
    ctx.fillText(yr.toString(), x, y1 + 4);
  });

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  huangData.forEach((d, i) => {
    const x = linScale(d.year, xMin, xMax, x0, x1);
    const y = logScale(d.perf, yMin, yMax, y1, y0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  huangData.forEach(d => {
    const x = linScale(d.year, xMin, xMax, x0, x1);
    const y = logScale(d.perf, yMin, yMax, y1, y0);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    if (d.label) {
      ctx.fillStyle = fg;
      ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.label, x + 6, y - 8);
    }
  });

  ctx.save();
  ctx.translate(12, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = text;
  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AI perf (×, log)', 0, 0);
  ctx.restore();
}

// ---------- Chart 4: Scaling laws (loss vs compute, log-log) ----------
function drawScalingChart() {
  const canvas = document.getElementById('scaling-chart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const isMobile = w < 480;
  const padL = isMobile ? 44 : 56;
  const padR = isMobile ? 12 : 24;
  const padT = 20;
  const padB = 36;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;

  const xMin = 1e17, xMax = 1e27;
  const yMin = 1.5, yMax = 6;

  const grid = cssVar('--color-border');
  const text = cssVar('--color-text-muted');
  const accent = cssVar('--color-cost') || '#1a8754';
  const fg = cssVar('--color-text');

  // Power law: loss = a * compute^(-alpha) + b ; with a, alpha, b chosen for shape
  const a = 30, alpha = 0.05, b = 1.6;
  const lossAt = (c) => a * Math.pow(c, -alpha) + b;

  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  // Y gridlines
  [2, 3, 4, 5].forEach(v => {
    const y = linScale(v, yMin, yMax, y1, y0);
    ctx.beginPath();
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.fillStyle = text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(v.toString(), x0 - 6, y);
  });

  // X gridlines (log)
  const supers = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
  for (let e = 18; e <= 26; e += 2) {
    const x = logScale(Math.pow(10, e), xMin, xMax, x0, x1);
    ctx.strokeStyle = grid;
    ctx.beginPath();
    ctx.moveTo(x, y0); ctx.lineTo(x, y1);
    ctx.stroke();
    const tens = Math.floor(e / 10), ones = e % 10;
    const expStr = (tens > 0 ? supers[tens] : '') + supers[ones];
    ctx.fillStyle = text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`10${expStr}`, x, y1 + 4);
  }

  // Curve
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const N = 80;
  for (let i = 0; i <= N; i++) {
    const c = Math.pow(10, log10(xMin) + (log10(xMax) - log10(xMin)) * (i / N));
    const loss = lossAt(c);
    const x = logScale(c, xMin, xMax, x0, x1);
    const y = linScale(Math.max(yMin, Math.min(yMax, loss)), yMin, yMax, y1, y0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Annotation points
  const pts = [
    { c: 1e19, label: 'GPT-2' },
    { c: 3e23, label: 'GPT-3' },
    { c: 2e25, label: 'GPT-4' },
  ];
  pts.forEach(p => {
    const x = logScale(p.c, xMin, xMax, x0, x1);
    const y = linScale(lossAt(p.c), yMin, yMax, y1, y0);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    if (!isMobile || p.label !== 'GPT-2') {
      ctx.fillStyle = fg;
      ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, x + 6, y - 8);
    }
  });

  // Axis labels
  ctx.fillStyle = text;
  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Compute (FLOPs, log)', (x0 + x1) / 2, h - 4);

  ctx.save();
  ctx.translate(12, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText('Test loss (lower = better)', 0, 0);
  ctx.restore();
}

// ---------- Chart 5: Cost decline (LLMflation) ----------
const costData = [
  { date: 'Mar 2023', t: 0,    price: 36 },
  { date: 'Aug 2023', t: 0.42, price: 12 },
  { date: 'Mar 2024', t: 1.0,  price: 3 },
  { date: 'Aug 2024', t: 1.42, price: 0.8 },
  { date: 'Dec 2024', t: 1.75, price: 0.13 },
];

function drawCostChart() {
  const canvas = document.getElementById('cost-chart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const isMobile = w < 480;
  const padL = isMobile ? 48 : 60;
  const padR = isMobile ? 16 : 30;
  const padT = 20;
  const padB = 36;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;

  const xMin = 0, xMax = 1.85;
  const yMin = 0.1, yMax = 50;

  const grid = cssVar('--color-border');
  const text = cssVar('--color-text-muted');
  const accent = cssVar('--color-cost') || '#1a8754';
  const fg = cssVar('--color-text');

  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  // Y log gridlines
  [0.1, 1, 10].forEach(v => {
    const y = logScale(v, yMin, yMax, y1, y0);
    ctx.beginPath();
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.fillStyle = text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`$${v < 1 ? v.toFixed(2) : v}`, x0 - 6, y);
  });

  // X labels at data points
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const labelPts = isMobile ? [costData[0], costData[2], costData[4]] : costData;
  labelPts.forEach(d => {
    const x = linScale(d.t, xMin, xMax, x0, x1);
    ctx.fillStyle = text;
    ctx.fillText(d.date, x, y1 + 4);
  });

  // Line
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  costData.forEach((d, i) => {
    const x = linScale(d.t, xMin, xMax, x0, x1);
    const y = logScale(d.price, yMin, yMax, y1, y0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Points + price labels
  costData.forEach((d, i) => {
    const x = linScale(d.t, xMin, xMax, x0, x1);
    const y = logScale(d.price, yMin, yMax, y1, y0);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    // price label above point
    if (!isMobile || i === 0 || i === costData.length - 1) {
      ctx.fillStyle = fg;
      ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(fmtMoney(d.price), x, y - 8);
    }
  });

  ctx.save();
  ctx.translate(12, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = text;
  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$ / M tokens (log)', 0, 0);
  ctx.restore();
}

// ---------- Chart 6: Forecast 2023-2035 ----------
function drawForecastChart() {
  const canvas = document.getElementById('forecast-chart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const isMobile = w < 520;
  const padL = isMobile ? 52 : 72;
  const padR = isMobile ? 16 : 150;
  const padT = 28;
  const padB = 40;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;

  const xMin = 2023, xMax = 2035;
  const yMin = 1e25, yMax = 1e34;

  const grid = cssVar('--color-border');
  const text = cssVar('--color-text-muted');
  const cCompute = cssVar('--color-compute') || '#1f4ed8';
  const cWarn = cssVar('--color-warn') || '#d97706';
  const cEnergy = cssVar('--color-energy') || '#c9582b';
  const fg = cssVar('--color-text');

  ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;

  const supers = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
  for (let e = 25; e <= 34; e++) {
    const y = logScale(Math.pow(10, e), yMin, yMax, y1, y0);
    ctx.beginPath();
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    ctx.stroke();
    if (e % 2 === 1) {
      const tens = Math.floor(e / 10), ones = e % 10;
      const expStr = supers[tens] + supers[ones];
      ctx.fillStyle = text;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`10${expStr}`, x0 - 6, y);
    }
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  [2023, 2026, 2029, 2032, 2035].forEach(yr => {
    const x = linScale(yr, xMin, xMax, x0, x1);
    ctx.fillStyle = text;
    ctx.fillText(yr.toString(), x, y1 + 6);
  });

  // 3 scenarios — start at 2e25 in 2023
  const start = 2e25;
  const scenarios = [
    { name: 'Plateau · 1.5×/yr',     mult: 1.5, color: cWarn },
    { name: 'Continuation · 4×/yr',  mult: 4.0, color: cCompute },
    { name: 'Acceleration · 5×/yr',  mult: 5.0, color: cEnergy },
  ];

  scenarios.forEach(s => {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let lastX = 0, lastY = 0;
    for (let yr = 2023; yr <= 2035; yr += 0.25) {
      const v = start * Math.pow(s.mult, yr - 2023);
      const x = linScale(yr, xMin, xMax, x0, x1);
      const y = logScale(Math.min(v, yMax), yMin, yMax, y1, y0);
      if (yr === 2023) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      lastX = x; lastY = y;
    }
    ctx.stroke();

    // End label
    if (!isMobile) {
      ctx.fillStyle = s.color;
      ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.name, lastX + 6, lastY);
      // 2035 value
      const v2035 = start * Math.pow(s.mult, 12);
      ctx.fillStyle = text;
      ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText(`→ ${fmtSci(v2035)}`, lastX + 6, lastY + 14);
    }
  });

  // Mobile legend at top
  if (isMobile) {
    ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    let lx = x0 + 4, ly = y0 + 2;
    scenarios.forEach((s, i) => {
      ctx.fillStyle = s.color;
      ctx.fillRect(lx, ly + 4, 10, 2);
      ctx.fillText(s.name.split(' · ')[0], lx + 14, ly);
      ly += 12;
    });
  }

  // Today marker
  const xToday = linScale(2025.4, xMin, xMax, x0, x1);
  ctx.strokeStyle = text;
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(xToday, y0); ctx.lineTo(xToday, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = text;
  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  if (!isMobile) ctx.fillText('today', xToday + 4, y0 + 2);

  // Y axis label
  ctx.save();
  ctx.translate(14, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = text;
  ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Frontier training compute (FLOPs, log)', 0, 0);
  ctx.restore();
}

// ---------- Render all + theme/resize observers ----------
function drawAll() {
  drawComputeChart();
  drawMooreChart();
  drawHuangChart();
  drawScalingChart();
  drawCostChart();
  drawForecastChart();
}

// initial paint after fonts/layout settle
window.addEventListener('load', () => {
  drawAll();
  // double-paint after a beat to fix any DPR/layout race
  setTimeout(drawAll, 50);
});

// Re-render on theme change
const themeObs = new MutationObserver(drawAll);
themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// Re-render on resize (debounced)
let resizeT;
window.addEventListener('resize', () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(drawAll, 150);
});

// Smooth-scroll TOC
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const t = document.getElementById(id);
    if (t) {
      e.preventDefault();
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
