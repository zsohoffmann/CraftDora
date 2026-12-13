// ===================================================================
// CraftDora studio – cross-stitch workspace
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================
CRAFTS.stitch = (() => {
  const DEF = { width: 80, colors: 12, shape: 'original', cropX: 0.5, cropY: 0.5, cropZoom: 1, vivid: 1.25, contrast: 1, highlights: 0, shadows: 0,
                cleanup: true, dmc: true, cell: 20, colored: true };
  const C = {
    id: 'stitch', panelId: 'p-stitch', listPanel: 'p-threads',
    viewLabels: { pattern: 'viewPattern', preview: 'viewPreview', progress: 'viewProgress' },
    S: Object.assign({}, DEF, store.get('settings', {}), { view: 'pattern', markMode: 'single', showDone: store.get('showDone', false), highlight: null }),
  };
  const S = C.S;
  let pattern = null, patKey = '', renders = {}, done = null, doneCounts = [], undo = [], progKey = '', stroke = null, regionStart = -1;
  let timer = 0, gen = 0;
  const over = mkCanvas(1, 1), wrap = document.createElement('div');
  wrap.className = 'sheet'; over.className = 'layer';

  /** Frees the cached renders' pixel memory (Safari limits the total canvas size). */
  function freeRenders() {
    for (const v of Object.values(renders)) { const c = v && (v.base || v); if (c && c.width !== undefined) c.width = c.height = 0; }
    renders = {};
  }
  C.cropAspect = () => S.shape === 'original' ? null : 1;
  C.cropCircle = () => S.shape === 'circle';
  C.ctlLabel = k => k === 'width' && S.shape === 'circle' ? t('diameter') : null;
  C.hasResult = () => !!pattern;
  C.progressKey = () => pattern && done && done.some(v => v) ? 'p:' + progKey : '';
  C.canMark = () => !!pattern && S.view === 'progress';
  C.settingsSnapshot = () => Object.assign(Object.fromEntries(Object.keys(DEF).map(k => [k, S[k]])), { view: S.view });
  C.applySettings = o => { for (const k of Object.keys(DEF)) if (o[k] !== undefined) S[k] = o[k]; S.view = o.view || 'pattern'; syncControls(); };
  C.progressPct = () => pattern && done ? Math.round(doneCounts.reduce((a, b) => a + b, 0) / Math.max(1, pattern.stitches) * 100) : 0;

  function syncControls() {
    $('#cleanup').checked = S.cleanup; $('#dmc').checked = S.dmc; $('#colored').checked = S.colored;
    selSeg('#shapeSeg', S.shape); selSeg('#viewSeg', S.view); selSeg('#markSeg', S.markMode);
    $$('#p-stitch [data-ctl], #imageBlock [data-ctl]').forEach(updateCtl);
  }
  C.enter = () => {
    Object.assign(S, DEF, store.get('settings', {}), { view: 'pattern', highlight: null });
    pattern = null; patKey = ''; freeRenders(); done = null; undo = [];
    syncControls(); updateLists(); updateTools();
  };
  C.leave = () => { clearTimeout(timer); gen++; setStatus(''); busy(false); freeRenders(); };
  C.newImage = () => { S.cropX = 0.5; S.cropY = 0.5; S.cropZoom = 1; patKey = ''; syncControls(); Crop.draw(); C.regenerate(); };

  // ---------------------------------------------------------------- generation
  C.changed = (redrawCrop = true) => {
    store.set('settings', Object.fromEntries(Object.keys(DEF).map(k => [k, S[k]])));
    if (redrawCrop) Crop.draw();
    clearTimeout(timer); timer = setTimeout(C.regenerate, 160);
  };
  C.regenerate = () => {
    if (!App.img) return;
    const my = ++gen, img = App.img;
    busy(true);
    requestAnimationFrame(() => setTimeout(() => {
      if (App.craft !== C) { busy(false); return; }
      if (my !== gen) return;
      const crop = Crop.current();
      const key = JSON.stringify([App.imgId, S.width, S.colors, S.cleanup, S.dmc, S.shape, crop && [crop.x | 0, crop.y | 0, crop.w | 0], S.vivid, S.contrast, S.highlights, S.shadows]);
      try {
        if (key !== patKey) {
          pattern = makePattern(img, { width: Math.round(S.width), colors: Math.round(S.colors), cleanup: S.cleanup, dmc: S.dmc, shape: S.shape, crop,
                                       vivid: S.vivid, contrast: S.contrast, highlights: S.highlights, shadows: S.shadows });
          patKey = key; loadProgress();
        }
        freeRenders();
        C.showView();
        touchProject(renderCells(pattern, Math.max(1, Math.floor(320 / Math.max(pattern.w, pattern.h))), true, false, false));
      } catch (e) { console.error(e); showErr(String(e.message || e)); }
      busy(false);
      updateWorkChrome();
    }, 0));
  };
  function getRender(kind) {
    if (!pattern) return null;
    if (!renders[kind]) {
      if (kind === 'pattern') renders.pattern = renderPattern(pattern, Math.round(S.cell), S.colored, App.imgName);
      else if (kind === 'preview') renders.preview = renderStitched(pattern);
      else if (kind === 'progress') {
        const pc = Math.max(8, Math.min(24, Math.floor(4800 / Math.max(pattern.w, pattern.h))));
        let cell = pc; while (pattern.w * pattern.h * cell * cell > MAX_AREA && cell > 4) cell--;
        renders.progress = { cell, base: renderCells(pattern, cell, S.colored, true, true) };
      }
    }
    return renders[kind];
  }

  // ---------------------------------------------------------------- views
  C.showView = () => {
    selSeg('#viewSeg', S.view);
    updateTools();
    if (!pattern) { Stage.clear(); updateLists(); return; }
    if (S.view === 'progress') {
      const r = getRender('progress');
      over.width = r.base.width; over.height = r.base.height;
      r.base.className = 'layer'; wrap.replaceChildren(r.base, over);
      wrap.style.width = r.base.width + 'px'; wrap.style.height = r.base.height + 'px';
      Stage.set(wrap, r.base.width, r.base.height, { pixelated: true, maxS: Math.max(2, 64 / r.cell) });
      redrawOverlay();
    } else {
      const src = getRender(S.view);
      src.className = 'sheet';
      Stage.set(src, src.width, src.height, { maxS: 3 });
    }
    Crop.draw(); updateLists();
  };

  // ---------------------------------------------------------------- progress
  function loadProgress() {
    progKey = stableKey(pattern); undo = []; S.highlight = null;
    done = new Uint8Array(pattern.labels.length);
    try { const raw = localStorage.getItem(LS + 'p:' + progKey); if (raw) { const u = unb64(raw); if (u.length === done.length) done = u; } } catch {}
    recount();
  }
  let saveTimer = 0;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(LS + 'p:' + progKey, b64(done)); } catch {} touchProject(); }, 300);
  }
  function recount() { doneCounts = new Array(pattern.palette.length).fill(0); pattern.labels.forEach((l, i) => { if (l >= 0 && done[i]) doneCounts[l]++; }); }
  let dim = '239,232,220';
  function drawOverCell(x, i) {
    const cs = renders.progress.cell, cx = (i % pattern.w) * cs, cy = Math.floor(i / pattern.w) * cs, l = pattern.labels[i];
    x.clearRect(cx, cy, cs, cs);
    if (l < 0) return;
    if (S.highlight !== null && l !== S.highlight) { x.fillStyle = `rgba(${dim},0.78)`; x.fillRect(cx, cy, cs, cs); }
    if (!done[i]) return;
    if (S.showDone) {
      x.fillStyle = 'rgba(33,158,77,0.42)'; x.fillRect(cx, cy, cs, cs);
      const lw = Math.max(1.5, cs * 0.15);
      x.lineCap = x.lineJoin = 'round';
      x.beginPath(); x.moveTo(cx + cs * 0.24, cy + cs * 0.53); x.lineTo(cx + cs * 0.42, cy + cs * 0.70); x.lineTo(cx + cs * 0.77, cy + cs * 0.31);
      x.strokeStyle = 'rgba(13,77,31,0.55)'; x.lineWidth = lw + Math.max(1, cs * 0.06); x.stroke();
      x.strokeStyle = '#fff'; x.lineWidth = lw; x.stroke();
    } else { x.fillStyle = `rgba(${dim},0.92)`; x.fillRect(cx, cy, cs, cs); }   // almost disappears
  }
  function redrawOverlay() {
    if (!pattern || !renders.progress) return;
    dim = stageRGB();
    const x = over.getContext('2d'); x.clearRect(0, 0, over.width, over.height);
    for (let i = 0; i < done.length; i++) if (done[i] || S.highlight !== null) drawOverCell(x, i);
    updateLists();
  }
  function apply(indices, value) {
    const changedIdx = [];
    for (const i of indices) if (pattern.labels[i] >= 0 && done[i] !== value) { done[i] = value; changedIdx.push(i); }
    if (!changedIdx.length) return;
    undo.push({ idx: changedIdx, value }); if (undo.length > 200) undo.shift();
    recount(); persist(); redrawOverlay();
  }
  function region(start) {
    const target = pattern.labels[start], w = pattern.w, h = pattern.h, seen = new Uint8Array(pattern.labels.length), out = [], st = [start];
    seen[start] = 1;
    while (st.length) {
      const i = st.pop(); out.push(i); const x = i % w, y = (i - x) / w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1])
        if (j >= 0 && !seen[j] && pattern.labels[j] === target) { seen[j] = 1; st.push(j); }
    }
    return out;
  }
  function cellXY(e) {
    const r = over.getBoundingClientRect();
    return [Math.floor((e.clientX - r.left) / r.width * pattern.w), Math.floor((e.clientY - r.top) / r.height * pattern.h)];
  }
  function cellAt(e) { const [x, y] = cellXY(e); return x >= 0 && y >= 0 && x < pattern.w && y < pattern.h ? y * pattern.w + x : -1; }
  function markCell(i) {
    const l = pattern.labels[i];
    if (l < 0 || done[i] === stroke.value) return;
    done[i] = stroke.value; doneCounts[l] += stroke.value ? 1 : -1; stroke.idx.push(i);
    drawOverCell(over.getContext('2d'), i);
  }
  C.markStart = e => {
    regionStart = -1; stroke = null;
    const i = cellAt(e); if (i < 0 || pattern.labels[i] < 0) return;
    if (S.markMode === 'region') { regionStart = i; return; }
    stroke = { value: done[i] ? 0 : 1, idx: [], last: cellXY(e) };
    markCell(i); updateTotals();
  };
  C.markMove = e => {
    if (!stroke) return;
    const [x1, y1] = cellXY(e), [x0, y0] = stroke.last, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 1; k <= n; k++) {   // fill the gap of fast strokes
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x >= 0 && y >= 0 && x < pattern.w && y < pattern.h) markCell(y * pattern.w + x);
    }
    stroke.last = [x1, y1]; updateTotals();
  };
  C.markEnd = (e, isTap) => {
    if (regionStart >= 0) { if (isTap) apply(region(regionStart), done[regionStart] ? 0 : 1); regionStart = -1; return; }
    if (stroke && stroke.idx.length) { undo.push({ idx: stroke.idx, value: stroke.value }); if (undo.length > 200) undo.shift(); persist(); updateLists(); }
    stroke = null;
  };
  C.markCancel = () => {
    regionStart = -1;
    if (stroke) { for (const i of stroke.idx) done[i] = stroke.value ? 0 : 1; recount(); redrawOverlay(); }
    stroke = null;
  };
  C.undo = () => {
    const e = undo.pop(); if (!e) return;
    for (const i of e.idx) done[i] = e.value ? 0 : 1;
    recount(); persist(); redrawOverlay();
  };
  C.toggleDone = () => { S.showDone = !S.showDone; store.set('showDone', S.showDone); if (pattern) redrawOverlay(); updateTools(); };
  C.clearHighlight = () => { S.highlight = null; redrawOverlay(); updateTools(); };
  C.onTheme = () => { if (S.view === 'progress' && pattern) redrawOverlay(); };
  C.onLang = () => { freeRenders(); if (pattern) C.showView(); else updateLists(); };

  // ---------------------------------------------------------------- side lists
  function updateTools() {
    const prog = S.view === 'progress' && !!pattern;
    $('#progTools').hidden = !prog;
    $('#doneBtn').classList.toggle('on', S.showDone);
    $('#hlOff').hidden = S.highlight === null;
    $('#undoBtn').disabled = !undo.length;
    selSeg('#markSeg', S.markMode);
  }
  function updateTotals() {
    if (!pattern || !done) return;
    const total = pattern.stitches, d = doneCounts.reduce((a, b) => a + b, 0), pct = Math.round(d / Math.max(1, total) * 100);
    $('#totalBar').style.width = pct + '%';
    $('#totalText').textContent = `${d} / ${total} ${t('stitchesDone')} (${pct}%)`;
    setStatus(S.view === 'progress' ? `${pct}% ${t('pctDone')}` : '');
    $('#undoBtn').disabled = !undo.length && !stroke;
    if (S.view === 'progress') $$('#threads .item').forEach(row => {
      const i = +row.dataset.i, bar = row.querySelector('.bar i');
      row.querySelector('.cnt').textContent = `${doneCounts[i]}/${pattern.counts[i]}`;
      if (bar) bar.style.width = (doneCounts[i] / pattern.counts[i] * 100) + '%';
    });
  }
  function updateLists() {
    const prog = S.view === 'progress' && !!pattern;
    $('#progSummary').hidden = !prog; $('#threadHelp').hidden = !prog;
    $('#noThreads').hidden = !!pattern; $('#copyBtn').hidden = !pattern;
    updateTools();
    if (!pattern) { $('#stats').innerHTML = ''; $('#threads').innerHTML = ''; setStatus(''); return; }
    const p = pattern;
    $('#stats').innerHTML = `<b>${p.w} × ${p.h} ${t('stitches')}, ${p.palette.length} ${t('colours')}</b><br>` +
      (p.shape === 'circle' ? t('inCircle').replace('{n}', p.stitches) + '<br>' : '') + `<span class="muted">${aidaText(p)}</span>`;
    $('#threadTitle').textContent = p.threads ? t('threads') : t('colorsTitle');
    const list = $('#threads'); list.innerHTML = '';
    p.palette.forEach((col, i) => {
      const row = document.createElement('div');
      row.className = 'item' + (prog ? ' clickable' : '') + (prog && S.highlight === i ? ' sel' : '');
      row.dataset.i = i;
      const fg = luminance(col) < 0.5 ? '#fff' : '#000';
      const name = p.threads ? `<b>DMC ${p.threads[i].code}</b><span>${p.threads[i].name}</span>` : `<b>${hex(col)}</b>`;
      row.innerHTML = `<div class="sw" style="background:${css(col)};color:${fg}">${symbol(i)}</div><div class="txt">${name}${prog ? '<div class="bar"><i></i></div>' : ''}</div><span class="cnt">${p.counts[i]}</span>` +
        (prog ? `<button class="mark" title="${t('markColour')}" aria-label="${t('markColour')}">${icon('check')}</button>` : '');
      if (prog) {
        row.addEventListener('click', e => { if (e.target.closest('.mark')) return; S.highlight = S.highlight === i ? null : i; redrawOverlay(); });
        row.querySelector('.mark').addEventListener('click', () => {
          const idx = []; p.labels.forEach((l, j) => { if (l === i) idx.push(j); });
          apply(idx, doneCounts[i] < p.counts[i] ? 1 : 0);
        });
      }
      list.appendChild(row);
    });
    updateTotals();
  }

  // ---------------------------------------------------------------- export
  C.exportPng = () => {
    if (!pattern) return;
    const prev = S.view === 'preview';
    download(getRender(prev ? 'preview' : 'pattern'), `${safeName(App.imgName)}_${t(prev ? 'fileSuffixPreview' : 'fileSuffixPattern')}.png`);
  };
  C.print = () => {
    if (!pattern) return;
    busy(true);
    setTimeout(() => printPages(emit => renderPrintPages(pattern, S.colored, App.imgName, c => emit(c, false)), 'a4'), 30);
  };
  function copyList() {
    if (!pattern) return;
    const p = pattern, lines = [`${t('chartTitle')} – ${p.w} × ${p.h} ${t('stitches')}, ${p.palette.length} ${t('colours')}`, ''];
    p.palette.forEach((c, i) => lines.push(`${symbol(i)}  ${p.threads ? `DMC ${p.threads[i].code} – ${p.threads[i].name}` : hex(c)}  –  ${p.counts[i]} ${t('stitches')}`));
    copyText(lines.join('\n'), $('#copyBtn'));
  }

  C.init = () => {
    ['cleanup', 'dmc', 'colored'].forEach(k => $('#' + k).addEventListener('change', e => { S[k] = e.target.checked; C.changed(); }));
    $('#p-stitch .resetAll').addEventListener('click', () => { Object.assign(S, { vivid: 1.25, contrast: 1, highlights: 0, shadows: 0 }); syncControls(); C.changed(); });
    segment('#shapeSeg', v => { S.shape = v; syncControls(); C.changed(); });
    segment('#markSeg', v => S.markMode = v);
    $('#clearAll').addEventListener('click', () => { if (pattern && confirm(t('confirmClear'))) apply(Array.from(done.keys()), 0); });
    $('#copyBtn').addEventListener('click', copyList);
  };
  C.setView = v => { S.view = v; if (v !== 'progress') S.highlight = null; C.showView(); touchProject(); };
  C.setMarkMode = v => { S.markMode = v; };
  return C;
})();

function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); }
function unb64(str) { const s = atob(str), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
