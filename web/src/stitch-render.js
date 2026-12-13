// ===================================================================
// CraftDora cross-stitch renderers – chart, stitched preview, progress base, print pages
// ===================================================================
/** One cell: background colour + symbol. */
function cellTile(c, sym, colored, size) {
  const t = mkCanvas(size, size), x = t.getContext('2d');
  x.fillStyle = colored ? css(c) : '#fff'; x.fillRect(0, 0, size, size);
  if (sym) {
    x.fillStyle = colored && luminance(c) < 0.5 ? '#fff' : '#000';
    x.font = `700 ${Math.round(size * 0.64)}px ${FONT}`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(sym, size / 2, size / 2 + size * 0.04);
  }
  return t;
}

function drawGrid(x, ox, oy, w, h, cell, thin = 1, thick = 2) {
  x.save();
  x.strokeStyle = 'rgba(0,0,0,0.38)'; x.lineWidth = thin; x.beginPath();
  for (let i = 0; i <= w; i++) if (i % 10) { const xx = ox + i * cell + 0.5; x.moveTo(xx, oy); x.lineTo(xx, oy + h * cell); }
  for (let j = 0; j <= h; j++) if (j % 10) { const yy = oy + j * cell + 0.5; x.moveTo(ox, yy); x.lineTo(ox + w * cell, yy); }
  x.stroke();
  x.strokeStyle = '#000'; x.lineWidth = thick; x.beginPath();
  for (let i = 0; i <= w; i += 10) { x.moveTo(ox + i * cell, oy); x.lineTo(ox + i * cell, oy + h * cell); }
  for (let j = 0; j <= h; j += 10) { x.moveTo(ox, oy + j * cell); x.lineTo(ox + w * cell, oy + j * cell); }
  x.stroke(); x.strokeRect(ox, oy, w * cell, h * cell);
  x.restore();
}

/** Grid only – for the Progress view and the print overview. */
function renderCells(p, cell, colored, symbols, grid) {
  const c = mkCanvas(p.w * cell, p.h * cell), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  const tiles = p.palette.map((col, i) => cellTile(col, symbols ? symbol(i) : null, colored, cell));
  for (let y = 0; y < p.h; y++) for (let xx = 0; xx < p.w; xx++) {
    const l = p.labels[y * p.w + xx]; if (l >= 0) x.drawImage(tiles[l], xx * cell, y * cell);
  }
  if (grid) drawGrid(x, 0, 0, p.w, p.h, cell, 1, 2);
  return c;
}

function legendLabel(p, i, maxName = 30) {
  if (p.threads) {
    let n = p.threads[i].name; if (n.length > maxName) n = n.slice(0, maxName - 1) + '…';
    return `DMC ${p.threads[i].code}  ${n}  ·  ${p.counts[i]} ${t('stitches')}`;
  }
  return `${i + 1}.  ${hex(p.palette[i])}  ·  ${p.counts[i]} ${t('stitches')}`;
}
const infoLine = p => `${p.w} × ${p.h} ${t('stitches')}  ·  ${p.palette.length} ${p.threads ? t('dmcColours') : t('colours')}  ·  `
  + aidaText(p);
const num1 = v => { const s = v.toFixed(1); return isHu() ? s.replace('.', ',') : s; };
const aidaText = p => t('aida').replace('{w}', num1(p.w / 14 * 2.54)).replace('{h}', num1(p.h / 14 * 2.54));

/** The chart with header, numbers, centre markers and key (PNG export + Pattern view). */
function renderPattern(p, requestedCell, colored, title) {
  const colW = p.threads ? 440 : 300, rowH = 34, headerH = 76;
  let cell = Math.max(6, Math.min(requestedCell, Math.floor(9000 / Math.max(p.w, p.h))));
  let L;
  for (;;) {
    const margin = Math.max(48, cell * 2), gridW = p.w * cell, gridH = p.h * cell;
    const contentW = Math.max(gridW, colW * 2), cols = Math.max(1, Math.floor(contentW / colW));
    const rows = Math.ceil(p.palette.length / cols), legendTop = headerH + margin + gridH + 44;
    L = { margin, gridW, gridH, cols, rows, legendTop, W: contentW + margin * 2, H: legendTop + 36 + rows * rowH + margin / 2 };
    if (L.W * L.H <= MAX_AREA || cell <= 6) break;
    cell--;
  }
  const c = mkCanvas(L.W, L.H), x = c.getContext('2d');
  const ox = L.margin, oy = headerH + L.margin;
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.textBaseline = 'top';
  x.fillStyle = '#000'; x.font = `700 22px ${FONT}`; x.fillText(`${t('chartTitle')} – ${title}`, L.margin, 18);
  x.fillStyle = '#555'; x.font = `14px ${FONT}`; x.fillText(infoLine(p), L.margin, 50);

  const tiles = p.palette.map((col, i) => cellTile(col, symbol(i), colored, cell));
  for (let y = 0; y < p.h; y++) for (let xx = 0; xx < p.w; xx++) {
    const l = p.labels[y * p.w + xx]; if (l >= 0) x.drawImage(tiles[l], ox + xx * cell, oy + y * cell);
  }
  drawGrid(x, ox, oy, p.w, p.h, cell);
  if (p.shape === 'circle') {
    x.strokeStyle = 'rgba(217,31,89,0.8)'; x.lineWidth = 2; x.beginPath();
    x.ellipse(ox + L.gridW / 2, oy + L.gridH / 2, L.gridW / 2, L.gridH / 2, 0, 0, Math.PI * 2); x.stroke();
  }
  // numbers every ten
  x.fillStyle = '#555'; x.font = `11px ${FONT}`; x.textBaseline = 'alphabetic';
  x.textAlign = 'center'; for (let i = 10; i <= p.w; i += 10) x.fillText(String(i), ox + i * cell, oy - 18);
  x.textAlign = 'right'; for (let j = 10; j <= p.h; j += 10) x.fillText(String(j), ox - 16, oy + j * cell + 4);
  x.textAlign = 'left';
  // red centre markers
  x.fillStyle = '#d91f40'; x.beginPath();
  const cx = ox + L.gridW / 2, cy = oy + L.gridH / 2;
  x.moveTo(cx - 6, oy - 13); x.lineTo(cx + 6, oy - 13); x.lineTo(cx, oy - 3); x.closePath();
  x.moveTo(ox - 13, cy - 6); x.lineTo(ox - 13, cy + 6); x.lineTo(ox - 3, cy); x.closePath(); x.fill();
  // key
  x.textBaseline = 'top'; x.fillStyle = '#000'; x.font = `700 16px ${FONT}`; x.fillText(t('key'), L.margin, L.legendTop);
  const sw = rowH - 8; x.font = `13px ${FONT}`;
  p.palette.forEach((col, i) => {
    const cc = i % L.cols, rr = Math.floor(i / L.cols);
    const lx = L.margin + cc * colW, ly = L.legendTop + 32 + rr * rowH;
    x.drawImage(cellTile(col, symbol(i), true, sw), lx, ly);
    x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 1; x.strokeRect(lx + 0.5, ly + 0.5, sw - 1, sw - 1);
    x.fillStyle = '#000'; x.fillText(legendLabel(p, i), lx + sw + 10, ly + (sw - 15) / 2);
  });
  madeWith(x, L.W, L.H, 13, Math.max(12, L.margin / 2 - 6));
  return c;
}

/** One cross stitch (X) with shaded thread on a transparent background. */
function stitchTile(c, size) {
  const t = mkCanvas(size, size), x = t.getContext('2d');
  const inset = size * 0.1, lw = size * 0.42;
  const dark = c.map(v => v * 0.68), light = c.map(v => v + (1 - v) * 0.4);
  x.lineCap = 'round';
  const thread = (ax, ay, bx, by) => {
    for (const [col, w] of [[dark, lw], [c, lw * 0.7], [light, lw * 0.18]]) {
      x.strokeStyle = css(col); x.lineWidth = w; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
    }
  };
  thread(inset, size - inset, size - inset, inset);   // bottom thread: /
  thread(inset, inset, size - inset, size - inset);   // top thread: \
  return t;
}

/** Roughly how it will look stitched: cross stitches on Aida fabric (in a hoop for circles). */
function renderStitched(p) {
  let cell = Math.max(4, Math.min(16, Math.floor(4000 / Math.max(p.w, p.h))));
  while ((p.w + 6) * (p.h + 6) * cell * cell > MAX_AREA && cell > 4) cell--;
  const pad = cell * 3, gw = p.w * cell, gh = p.h * cell, W = gw + pad * 2, H = gh + pad * 2;
  const cv = mkCanvas(W, H), x = cv.getContext('2d');
  const fabric = [0.965, 0.95, 0.915], circle = p.shape === 'circle';
  const R = gw / 2 + cell * 1.2, cx = W / 2, cy = H / 2;
  x.save();
  if (circle) { x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip(); }
  x.fillStyle = css(fabric); x.fillRect(0, 0, W, H);
  x.fillStyle = css(fabric.map(v => v * 0.8));
  const hr = Math.max(0.6, cell * 0.09);
  x.beginPath();
  for (let yy = pad % cell; yy <= H; yy += cell) for (let xx = pad % cell; xx <= W; xx += cell) { x.moveTo(xx + hr, yy); x.arc(xx, yy, hr, 0, Math.PI * 2); }
  x.fill();
  const tiles = p.palette.map(col => stitchTile(col, cell));
  for (let y = 0; y < p.h; y++) for (let xx = 0; xx < p.w; xx++) {
    const l = p.labels[y * p.w + xx]; if (l >= 0) x.drawImage(tiles[l], pad + xx * cell, pad + y * cell);
  }
  x.restore();
  if (circle) {   // embroidery hoop
    const wood = [0.78, 0.6, 0.4], rr = R + cell * 0.6;
    x.lineWidth = cell * 1.6; x.strokeStyle = css(wood.map(v => v * 0.75)); x.beginPath(); x.arc(cx, cy, rr, 0, Math.PI * 2); x.stroke();
    x.lineWidth = cell * 1.1; x.strokeStyle = css(wood); x.beginPath(); x.arc(cx, cy, rr, 0, Math.PI * 2); x.stroke();
  }
  const fs = Math.max(9, Math.min(W * 0.011, 40, pad * 0.7));
  madeWith(x, W, H, fs, Math.max(4, (pad - fs) / 2));
  return cv;
}

/** Printable A4 pages (150 dpi): overview + key, then the chart in 40 × 60 pieces. */
/** emit(canvas) is called for every page as soon as it is drawn (pages are not kept, to save memory on tablets). */
function renderPrintPages(p, colored, title, emit) {
  const W = 1240, H = 1754, m = 70, colsPer = 40, rowsPer = 60, cell = 25;
  const pagesX = Math.ceil(p.w / colsPer), pagesY = Math.ceil(p.h / rowsPer), total = 1 + pagesX * pagesY;
  const footer = (x, n) => {
    x.save(); x.textBaseline = 'alphabetic'; x.fillStyle = '#888'; x.font = `16px ${FONT}`; x.textAlign = 'right';
    x.fillText(`${n} / ${total}`, W - m, H - 40); x.restore();
    madeWith(x, W, H, 15, 40, 'bl');
  };

  // ---- page 1: overview + key
  {
    const c = mkCanvas(W, H), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'top';
    x.fillStyle = '#000'; x.font = `700 36px ${FONT}`; x.fillText(`${t('chartTitle')} – ${title}`, m, m);
    x.fillStyle = '#555'; x.font = `20px ${FONT}`; x.fillText(infoLine(p), m, m + 52);
    const lRows = Math.max(1, Math.ceil(p.palette.length / 2)), lRowH = 30, legendH = 50 + lRows * lRowH;
    const ovTop = m + 110, ovMaxW = W - 2 * m, ovMaxH = H - m - legendH - ovTop - 60;
    if (ovMaxH > 120) {
      const ov = renderCells(p, Math.max(1, Math.min(8, Math.floor(2000 / Math.max(p.w, p.h)))), true, false, false);
      const s = Math.min(ovMaxW / ov.width, ovMaxH / ov.height), ow = ov.width * s, oh = ov.height * s, ox = m + (ovMaxW - ow) / 2;
      x.imageSmoothingEnabled = false; x.drawImage(ov, ox, ovTop, ow, oh);
      x.strokeStyle = '#444'; x.lineWidth = 1; x.strokeRect(ox, ovTop, ow, oh);
      if (pagesX * pagesY > 1) {
        const cs = ow / p.w; let n = 2;
        x.strokeStyle = '#d6245e'; x.fillStyle = '#d6245e'; x.lineWidth = 2; x.font = `700 20px ${FONT}`;
        for (let py = 0; py < pagesY; py++) for (let px = 0; px < pagesX; px++) {
          const c0 = px * colsPer, r0 = py * rowsPer;
          const rx = ox + c0 * cs, ry = ovTop + r0 * cs, rw = Math.min(colsPer, p.w - c0) * cs, rh = Math.min(rowsPer, p.h - r0) * cs;
          x.strokeRect(rx, ry, rw, rh); x.fillText(String(n++), rx + 5, ry + 4);
        }
      }
    }
    const lgTop = H - m - legendH, colWidth = (W - 2 * m) / 2;
    x.fillStyle = '#000'; x.font = `700 24px ${FONT}`; x.fillText(t('key'), m, lgTop);
    p.palette.forEach((col, i) => {
      const cc = Math.floor(i / lRows), rr = i % lRows, lx = m + cc * colWidth, ly = lgTop + 44 + rr * lRowH;
      x.drawImage(cellTile(col, symbol(i), true, 24), lx, ly);
      x.strokeStyle = '#555'; x.lineWidth = 1; x.strokeRect(lx + 0.5, ly + 0.5, 23, 23);
      x.fillStyle = '#000'; x.font = `17px ${FONT}`; x.fillText(legendLabel(p, i, 24), lx + 34, ly + 3);
    });
    footer(x, 1); emit(c);
  }
  // ---- pattern pages
  const tiles = p.palette.map((col, i) => cellTile(col, symbol(i), colored, cell));
  let n = 2;
  for (let py = 0; py < pagesY; py++) for (let px = 0; px < pagesX; px++) {
    const c0 = px * colsPer, r0 = py * rowsPer, c1 = Math.min(p.w, c0 + colsPer), r1 = Math.min(p.h, r0 + rowsPer);
    const c = mkCanvas(W, H), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'top';
    x.fillStyle = '#000'; x.font = `700 24px ${FONT}`; x.fillText(`${title} – ${t('page').replace('{n}', n)}`, m, m - 20);
    x.fillStyle = '#555'; x.font = `18px ${FONT}`;
    x.fillText(t('pageRange').replace('{c0}', c0 + 1).replace('{c1}', c1).replace('{r0}', r0 + 1).replace('{r1}', r1), m, m + 12);
    const gx = m + 50, gy = m + 80;
    for (let r = r0; r < r1; r++) for (let cc = c0; cc < c1; cc++) {
      const l = p.labels[r * p.w + cc]; if (l >= 0) x.drawImage(tiles[l], gx + (cc - c0) * cell, gy + (r - r0) * cell);
    }
    // grid aligned to the global numbering
    x.strokeStyle = 'rgba(0,0,0,0.38)'; x.lineWidth = 1; x.beginPath();
    for (let cc = c0; cc <= c1; cc++) if (cc % 10) { const xx = gx + (cc - c0) * cell + 0.5; x.moveTo(xx, gy); x.lineTo(xx, gy + (r1 - r0) * cell); }
    for (let r = r0; r <= r1; r++) if (r % 10) { const yy = gy + (r - r0) * cell + 0.5; x.moveTo(gx, yy); x.lineTo(gx + (c1 - c0) * cell, yy); }
    x.stroke();
    x.strokeStyle = '#000'; x.lineWidth = 2.5; x.beginPath();
    for (let cc = c0; cc <= c1; cc++) if (cc % 10 === 0) { const xx = gx + (cc - c0) * cell; x.moveTo(xx, gy); x.lineTo(xx, gy + (r1 - r0) * cell); }
    for (let r = r0; r <= r1; r++) if (r % 10 === 0) { const yy = gy + (r - r0) * cell; x.moveTo(gx, yy); x.lineTo(gx + (c1 - c0) * cell, yy); }
    x.stroke(); x.strokeRect(gx, gy, (c1 - c0) * cell, (r1 - r0) * cell);
    x.fillStyle = '#555'; x.font = `15px ${FONT}`; x.textBaseline = 'alphabetic';
    x.textAlign = 'center';
    for (let cc = Math.ceil((c0 + 1) / 10) * 10; cc <= c1; cc += 10) x.fillText(String(cc), gx + (cc - c0) * cell, gy - 8);
    x.textAlign = 'right';
    for (let r = Math.ceil((r0 + 1) / 10) * 10; r <= r1; r += 10) x.fillText(String(r), gx - 8, gy + (r - r0) * cell + 5);
    x.textAlign = 'left';
    footer(x, n++); emit(c);
  }
  return total;
}

