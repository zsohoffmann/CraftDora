// ===================================================================
// CraftDora paint-by-numbers renderers – outline sheet, painted preview, key, print pages
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================

/** Region borders as one path (pixel edges, collinear runs merged), in grid units. */
function pbnOutlinePath(R) {
  const { w, h, comp } = R, p = new Path2D();
  for (let y = 1; y < h; y++) {           // horizontal borders between row y-1 and y
    let start = -1;
    for (let x = 0; x <= w; x++) {
      const edge = x < w && comp[y * w + x] !== comp[(y - 1) * w + x];
      if (edge && start < 0) start = x;
      if (!edge && start >= 0) { p.moveTo(start, y); p.lineTo(x, y); start = -1; }
    }
  }
  for (let x = 1; x < w; x++) {           // vertical borders between column x-1 and x
    let start = -1;
    for (let y = 0; y <= h; y++) {
      const edge = y < h && comp[y * w + x] !== comp[y * w + x - 1];
      if (edge && start < 0) start = y;
      if (!edge && start >= 0) { p.moveTo(x, start); p.lineTo(x, y); start = -1; }
    }
  }
  p.rect(0, 0, w, h);
  return p;
}

/** Font size for a region's number, in output pixels. */
function pbnFontSize(R, c, scale, outLong) {
  const minFs = Math.max(6, outLong * 0.0034), maxFs = Math.max(10, outLong * 0.016);
  return Math.min(maxFs, Math.max(minFs, R.radius[c] * scale * 1.25));
}

/**
 * Outlines + numbers. opts: { bg: '#fff' | null, skip: Uint8Array(nRegions) – regions without number,
 * line: colour, num: colour, lineW }
 */
function drawPbnLines(x, R, scale, ox, oy, opts = {}) {
  const outLong = Math.max(R.w, R.h) * scale;
  if (!R._path) R._path = pbnOutlinePath(R);
  x.save();
  x.translate(ox, oy);
  if (opts.bg) { x.fillStyle = opts.bg; x.fillRect(0, 0, R.w * scale, R.h * scale); }
  x.save(); x.scale(scale, scale);
  x.strokeStyle = opts.line || 'rgba(70,70,70,0.75)';
  x.lineWidth = (opts.lineW || Math.max(1, outLong / 1800)) / scale;
  x.lineJoin = 'round'; x.stroke(R._path);
  x.restore();
  x.fillStyle = opts.num || 'rgba(60,60,60,0.9)';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  let lastFs = 0;
  for (let c = 0; c < R.nRegions; c++) {
    if (opts.skip && opts.skip[c]) continue;
    const fs = Math.round(pbnFontSize(R, c, scale, outLong) * 2) / 2;
    if (fs !== lastFs) { x.font = `500 ${fs}px ${FONT}`; lastFs = fs; }
    x.fillText(String(R.regColor[c] + 1), R.lx[c] * scale, R.ly[c] * scale + fs * 0.04);
  }
  x.restore();
}

/** Grid-resolution colour image: every pixel gets colourOf(regionIndex) → [r,g,b,a] 0…255 or null (transparent). */
function pbnGridImage(R, colourOf, into) {
  const c = into || mkCanvas(R.w, R.h);
  if (c.width !== R.w || c.height !== R.h) { c.width = R.w; c.height = R.h; }
  const x = c.getContext('2d'), id = x.createImageData(R.w, R.h), d = id.data;
  const cache = new Array(R.nRegions);
  for (let i = 0, n = R.w * R.h; i < n; i++) {
    const r = R.comp[i]; let v = cache[r];
    if (v === undefined) v = cache[r] = colourOf(r);
    if (!v) continue;
    const o = i * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = v[3] === undefined ? 255 : v[3];
  }
  x.putImageData(id, 0, 0);
  return c;
}
const rgb255 = c => c.map(v => Math.round(v * 255));

/** Subtle canvas grain over a painted picture (random, so it never forms moiré when scaled). */
function canvasTexture(x, W, H) {
  const n = 96, t = mkCanvas(n, n), tx = t.getContext('2d'), id = tx.createImageData(n, n), rand = rng(3);
  for (let i = 0; i < n * n; i++) {
    const v = rand(), o = i * 4, light = v > 0.5;
    id.data[o] = id.data[o + 1] = id.data[o + 2] = light ? 255 : 0;
    id.data[o + 3] = Math.round(Math.abs(v - 0.5) * 2 * 22);
  }
  tx.putImageData(id, 0, 0);
  x.save(); x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, W, H); x.restore();
}

/** The finished-painting preview (soft edges + canvas texture). */
function renderPbnPainted(R, long = 2400, watermark = true) {
  const scale = long / Math.max(R.w, R.h), W = Math.round(R.w * scale), H = Math.round(R.h * scale);
  const c = mkCanvas(W, H), x = c.getContext('2d');
  const grid = pbnGridImage(R, r => rgb255(R.palette[R.regColor[r]]));
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(grid, 0, 0, W, H);
  canvasTexture(x, W, H);
  if (watermark) { const fs = Math.max(10, long * 0.011); madeWith(x, W, H, fs, fs * 0.9); }
  return c;
}

/** Text for one colour in the key. */
function pbnKeyLabel(R, i) {
  const share = Math.max(0.1, R.area[i] / (R.w * R.h) * 100);
  const pct = (share < 1 ? share.toFixed(1) : Math.round(share)) + '%';
  if (R.paints) { const p = R.paints[i]; return [p.name || hex(R.palette[i]), [p.brand, paintTypeName(p.type)].filter(Boolean).join(' · '), pct]; }
  return [hex(R.palette[i]), '', pct];
}

/** Draws the colour key: numbered swatches in columns. Returns the height used. */
function drawPbnKey(x, R, left, top, width, sz = 30) {
  const cols = Math.max(1, Math.floor(width / (sz * 9))), colW = width / cols, rowH = sz + 14;
  x.save(); x.textBaseline = 'middle';
  R.palette.forEach((col, i) => {
    const cx = left + (i % cols) * colW, cy = top + Math.floor(i / cols) * rowH;
    x.fillStyle = css(col); x.beginPath(); x.arc(cx + sz / 2, cy + sz / 2, sz / 2, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 1; x.stroke();
    x.fillStyle = luminance(col) < 0.5 ? '#fff' : '#000'; x.textAlign = 'center';
    x.font = `700 ${Math.round(sz * 0.45)}px ${FONT}`; x.fillText(String(i + 1), cx + sz / 2, cy + sz / 2 + 1);
    const [a, b, pct] = pbnKeyLabel(R, i);
    x.textAlign = 'left'; x.fillStyle = '#000'; x.font = `600 ${Math.round(sz * 0.46)}px ${FONT}`;
    let name = a; const maxW = colW - sz - 22;
    while (x.measureText(name).width > maxW && name.length > 3) name = name.slice(0, -2) + '…';
    x.fillText(name, cx + sz + 10, cy + (b ? sz * 0.3 : sz / 2));
    x.fillStyle = '#666'; x.font = `${Math.round(sz * 0.38)}px ${FONT}`;
    let sub = (b ? b + '  ·  ' : '') + pct;
    while (x.measureText(sub).width > maxW && sub.length > 3) sub = sub.slice(0, -2) + '…';
    x.fillText(sub, cx + sz + 10, cy + (b ? sz * 0.78 : sz / 2 + sz * 0.5));
  });
  x.restore();
  return Math.ceil(R.palette.length / cols) * rowH;
}

/** PNG export of the outline sheet: title, sheet, key. */
function renderPbnSheet(R, title, info, long = 3000) {
  const scale = long / Math.max(R.w, R.h), gw = R.w * scale, gh = R.h * scale;
  const m = Math.round(long * 0.03), headerH = Math.round(long * 0.045), sz = Math.max(26, Math.round(long * 0.016));
  const W = Math.round(gw + 2 * m);
  const tmp = mkCanvas(10, 10).getContext('2d'); tmp.font = `${sz}px ${FONT}`;
  const cols = Math.max(1, Math.floor((W - 2 * m) / (sz * 9))), keyH = Math.ceil(R.palette.length / cols) * (sz + 14);
  const H = Math.round(headerH + m + gh + m * 0.8 + sz * 1.4 + keyH + m * 1.2);
  const c = mkCanvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.textBaseline = 'top'; x.fillStyle = '#000'; x.font = `700 ${Math.round(headerH * 0.45)}px ${FONT}`;
  x.fillText(`${t('pbnTitle')} – ${title}`, m, m * 0.6);
  x.fillStyle = '#555'; x.font = `${Math.round(headerH * 0.28)}px ${FONT}`; x.fillText(info, m, m * 0.6 + headerH * 0.58);
  const oy = headerH + m;
  drawPbnLines(x, R, scale, m, oy, { bg: '#fff' });
  const ky = oy + gh + m * 0.8;
  x.textBaseline = 'top'; x.fillStyle = '#000'; x.font = `700 ${Math.round(sz * 0.7)}px ${FONT}`; x.fillText(t('colourKey'), m, ky);
  drawPbnKey(x, R, m, ky + sz * 1.4, W - 2 * m, sz);
  madeWith(x, W, H, Math.max(12, long * 0.0055), m * 0.5);
  return c;
}

/** Print pages (150 dpi): the outline sheet fitted to the paper, then the key with a painted reference. */
function renderPbnPrintPages(R, title, info, paper) {
  const [pw, ph] = paper === 'a3' ? [1754, 2480] : [1240, 1754];
  const landscape = R.w > R.h * 1.05, W = landscape ? ph : pw, H = landscape ? pw : ph, m = 60;
  const pages = [];
  // ---- page 1: outline sheet
  {
    const c = mkCanvas(W, H), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.textBaseline = 'top'; x.fillStyle = '#000'; x.font = `700 26px ${FONT}`; x.fillText(`${t('pbnTitle')} – ${title}`, m, m - 24);
    x.fillStyle = '#555'; x.font = `17px ${FONT}`; x.fillText(info, m, m + 10);
    const top = m + 46, maxW = W - 2 * m, maxH = H - top - m;
    const scale = Math.min(maxW / R.w, maxH / R.h), ox = m + (maxW - R.w * scale) / 2;
    drawPbnLines(x, R, scale, ox, top, { bg: '#fff', lineW: 1.1 });
    x.textBaseline = 'alphabetic'; x.fillStyle = '#888'; x.font = `15px ${FONT}`; x.textAlign = 'right'; x.fillText('1 / 2', W - m, H - 24); x.textAlign = 'left';
    madeWith(x, W, H, 14, 24, 'bl');
    pages.push({ canvas: c, landscape });
  }
  // ---- page 2: key + painted reference (always portrait)
  {
    const c = mkCanvas(pw, ph), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, pw, ph);
    x.textBaseline = 'top'; x.fillStyle = '#000'; x.font = `700 30px ${FONT}`; x.fillText(t('colourKey'), m, m);
    const sz = 34, used = drawPbnKey(x, R, m, m + 56, pw - 2 * m, sz);
    const top = m + 56 + used + 40, maxW = pw - 2 * m, maxH = ph - top - m - 40;
    if (maxH > 150) {
      x.fillStyle = '#000'; x.font = `600 20px ${FONT}`; x.fillText(t('paintedRef'), m, top);
      const pic = renderPbnPainted(R, 1400, false);
      const s = Math.min(maxW / pic.width, (maxH - 34) / pic.height), dw = pic.width * s, dh = pic.height * s;
      x.drawImage(pic, m + (maxW - dw) / 2, top + 34, dw, dh);
      x.strokeStyle = '#999'; x.strokeRect(m + (maxW - dw) / 2, top + 34, dw, dh);
    }
    x.textBaseline = 'alphabetic'; x.fillStyle = '#888'; x.font = `15px ${FONT}`; x.textAlign = 'right'; x.fillText('2 / 2', pw - m, ph - 24); x.textAlign = 'left';
    madeWith(x, pw, ph, 14, 24, 'bl');
    pages.push({ canvas: c, landscape: false });
  }
  return { pages, paper };
}
