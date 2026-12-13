// ===================================================================
// CraftDora studio – paint-by-numbers workspace
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================
CRAFTS.pbn = (() => {
  const DEF = { preset: '40x50', orient: 'portrait', cropX: 0.5, cropY: 0.5, cropZoom: 1, pColors: 16, pDetail: 5, useStash: false,
                pVivid: 1.1, pContrast: 1, pHighlights: 0, pShadows: 0, paper: 'a4' };
  const C = {
    id: 'pbn', panelId: 'p-pbn', listPanel: 'p-colours',
    viewLabels: { pattern: 'viewOutline', preview: 'viewPainted', progress: 'viewProgress' },
    S: Object.assign({}, DEF, store.get('pbnSettings', {}), { view: 'pattern', showDone: store.get('pbnShowDone', true), highlight: null }),
  };
  const S = C.S, LONG = 2400;
  let R = null, rKey = '', renders = {}, painted = null, undo = [], progKey = '', stroke = null, tapReg = -1, paintedPerColor = [];
  let timer = 0, gen = 0, rafPending = false;
  const gridC = mkCanvas(1, 1), fill = mkCanvas(1, 1), lines = mkCanvas(1, 1), wrap = document.createElement('div');
  wrap.className = 'sheet'; fill.className = 'layer'; lines.className = 'layer'; wrap.append(fill, lines);

  const size = () => App.img ? pbnSize(S.preset, S.orient, App.img.width, App.img.height) : pbnSize(S.preset, S.orient, 1, 1);
  /** Frees the cached renders' pixel memory (Safari limits the total canvas size). */
  function freeRenders() {
    for (const v of Object.values(renders)) { const c = v && (v.base || v); if (c && c.width !== undefined) c.width = c.height = 0; }
    renders = {};
  }
  C.cropAspect = () => size().aspect;
  C.cropCircle = () => false;
  C.hasResult = () => !!R;
  C.progressKey = () => R && painted && painted.some(v => v) ? 'pbn:' + progKey : '';
  C.canMark = () => !!R && S.view === 'progress';
  C.settingsSnapshot = () => Object.assign(Object.fromEntries(Object.keys(DEF).map(k => [k, S[k]])), { view: S.view });
  C.applySettings = o => { for (const k of Object.keys(DEF)) if (o[k] !== undefined) S[k] = o[k]; S.view = o.view || 'pattern'; syncControls(); };
  C.progressPct = () => R && painted ? Math.round(painted.reduce((a, b) => a + b, 0) / Math.max(1, R.nRegions) * 100) : 0;
  const scale = () => LONG / Math.max(R.w, R.h);
  const usingStash = () => S.useStash && Stash.list().length >= 2;

  function syncControls() {
    $('#presetSel').value = S.preset; selSeg('#orientSeg', S.orient); selSeg('#paperSeg', S.paper); selSeg('#viewSeg', S.view);
    $('#orientSeg').hidden = S.preset === 'original' || S.preset === '30x30';
    const n = Stash.list().length;
    $('#useStash').checked = S.useStash && n >= 2; $('#useStash').disabled = n < 2;
    $('#stashHint').textContent = n >= 2 ? t('stashHintSome').replace('{n}', n) : t('stashHintNone');
    $$('#p-pbn [data-ctl], #imageBlock [data-ctl]').forEach(updateCtl);
  }
  C.enter = () => {
    Object.assign(S, DEF, store.get('pbnSettings', {}), { view: 'pattern', highlight: null });
    R = null; rKey = ''; freeRenders(); painted = null; undo = [];
    syncControls(); updateLists(); updateTools();
  };
  C.leave = () => { clearTimeout(timer); gen++; setStatus(''); busy(false); freeRenders(); };
  C.newImage = () => {
    S.cropX = 0.5; S.cropY = 0.5; S.cropZoom = 1; rKey = '';
    S.orient = App.img.width > App.img.height ? 'landscape' : 'portrait';
    syncControls(); Crop.draw(); C.regenerate();
  };
  C.stashChanged = () => { syncControls(); if (S.useStash && App.img) C.changed(); };

  // ---------------------------------------------------------------- generation
  C.changed = (redrawCrop = true) => {
    store.set('pbnSettings', Object.fromEntries(Object.keys(DEF).filter(k => !k.startsWith('crop')).map(k => [k, S[k]])));
    if (redrawCrop) Crop.draw();
    clearTimeout(timer); timer = setTimeout(C.regenerate, 250);
  };
  C.regenerate = () => {
    if (!App.img) return;
    const my = ++gen, img = App.img;
    busy(true);
    requestAnimationFrame(() => setTimeout(() => {
      if (App.craft !== C) { busy(false); return; }
      if (my !== gen) return;
      const crop = Crop.current(), paints = usingStash() ? Stash.forMatching() : null;
      const key = JSON.stringify([App.imgId, S.preset, S.orient, crop && [crop.x | 0, crop.y | 0, crop.w | 0, crop.h | 0], S.pColors, S.pDetail,
        paints && paints.map(p => p.hex + p.name), S.pVivid, S.pContrast, S.pHighlights, S.pShadows]);
      try {
        if (key !== rKey) {
          R = makePaintByNumbers(img, { crop, colors: S.pColors, detail: S.pDetail, paints,
                                        vivid: S.pVivid, contrast: S.pContrast, highlights: S.pHighlights, shadows: S.pShadows });
          rKey = key; loadProgress();
          freeRenders();
        }
        C.showView();
        touchProject(renderPbnPainted(R, 320, false));
      } catch (e) { console.error(e); showErr(String(e.message || e)); }
      busy(false);
      updateWorkChrome();
    }, 0));
  };
  const cm = v => Number.isInteger(v) ? String(v) : num1(v);
  function infoLine() {
    const sz = size(), parts = [];
    parts.push(sz.aspect ? t('canvasInfo').replace('{w}', cm(sz.wcm)).replace('{h}', cm(sz.hcm)) : t('freeRatio'));
    parts.push(`${R.nRegions} ${t('areas')}`, `${R.palette.length} ${R.paints ? t('paints') : t('colours')}`);
    return parts.join('  ·  ');
  }
  function getRender(kind) {
    if (!renders[kind]) {
      if (kind === 'pattern') { const c = mkCanvas(R.w * scale(), R.h * scale()); drawPbnLines(c.getContext('2d'), R, scale(), 0, 0, { bg: '#fff', lineW: 2.4, line: 'rgba(55,55,55,0.8)' }); renders.pattern = c; }
      else if (kind === 'preview') renders.preview = renderPbnPainted(R, LONG, false);
    }
    return renders[kind];
  }

  // ---------------------------------------------------------------- views
  C.showView = () => {
    selSeg('#viewSeg', S.view);
    updateTools();
    if (!R) { Stage.clear(); updateLists(); return; }
    const W = Math.round(R.w * scale()), H = Math.round(R.h * scale());
    if (S.view === 'progress') {
      fill.width = lines.width = W; fill.height = lines.height = H;
      wrap.style.width = W + 'px'; wrap.style.height = H + 'px';
      Stage.set(wrap, W, H, { maxS: 4 });
      redrawProgress();
    } else {
      const src = getRender(S.view); src.className = 'sheet';
      Stage.set(src, src.width, src.height, { maxS: 4 });
    }
    Crop.draw(); updateLists();
  };

  // ---------------------------------------------------------------- progress
  function loadProgress() {
    progKey = pbnKey(R); undo = []; S.highlight = null;
    painted = new Uint8Array(R.nRegions);
    try { const raw = localStorage.getItem(LS + 'pbn:' + progKey); if (raw) { const u = unb64(raw); if (u.length === painted.length) painted = u; } } catch {}
    recount();
  }
  let saveTimer = 0;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(LS + 'pbn:' + progKey, b64(painted)); } catch {} touchProject(); }, 300);
  }
  function recount() { paintedPerColor = new Array(R.palette.length).fill(0); for (let r = 0; r < R.nRegions; r++) if (painted[r]) paintedPerColor[R.regColor[r]]++; }
  const mix = (a, b, f) => [0, 1, 2].map(i => Math.round(a[i] * (1 - f) + b[i] * f));
  function redrawProgress() {
    if (!R || S.view !== 'progress') return;
    const pal = R.palette.map(rgb255), dim = stageRGB().split(',').map(Number), white = [255, 255, 255], hl = S.highlight;
    const grid = pbnGridImage(R, r => {
      const c = R.regColor[r];
      if (painted[r]) { const v = S.showDone ? pal[c] : dim; return hl !== null && c !== hl ? mix(v, dim, 0.6) : v; }
      if (hl === null) return white;
      return c === hl ? mix(white, pal[c], 0.5) : mix(white, dim, 0.78);
    }, gridC);
    const fx = fill.getContext('2d');
    fx.imageSmoothingEnabled = false; fx.clearRect(0, 0, fill.width, fill.height); fx.drawImage(grid, 0, 0, fill.width, fill.height);
    const lx = lines.getContext('2d'); lx.clearRect(0, 0, lines.width, lines.height);
    drawPbnLines(lx, R, scale(), 0, 0, { skip: painted, lineW: 2.4, line: 'rgba(55,55,55,0.8)' });
    updateTotals();
  }
  function scheduleRedraw() { if (rafPending) return; rafPending = true; requestAnimationFrame(() => { rafPending = false; redrawProgress(); }); }
  function apply(regs, value) {
    const ch = regs.filter(r => painted[r] !== value);
    if (!ch.length) return;
    ch.forEach(r => painted[r] = value);
    undo.push({ regs: ch, value }); if (undo.length > 200) undo.shift();
    recount(); persist(); redrawProgress(); updateLists();
  }
  function regionAt(e) {
    const r = fill.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * R.w), y = Math.floor((e.clientY - r.top) / r.height * R.h);
    return x >= 0 && y >= 0 && x < R.w && y < R.h ? R.comp[y * R.w + x] : -1;
  }
  function paintReg(r) {
    if (r < 0 || painted[r] === stroke.value || stroke.seen.has(r)) return;
    stroke.seen.add(r); painted[r] = stroke.value; stroke.regs.push(r);
    paintedPerColor[R.regColor[r]] += stroke.value ? 1 : -1;
    scheduleRedraw();
  }
  C.markStart = e => {
    const r = regionAt(e); tapReg = r; stroke = null;
    if (r < 0) return;
    stroke = { value: painted[r] ? 0 : 1, regs: [], seen: new Set() };
    paintReg(r);
  };
  C.markMove = e => { if (stroke) paintReg(regionAt(e)); };
  C.markEnd = () => {
    if (stroke && stroke.regs.length) { undo.push({ regs: stroke.regs, value: stroke.value }); if (undo.length > 200) undo.shift(); persist(); updateLists(); }
    stroke = null;
  };
  C.markCancel = () => { if (stroke) { stroke.regs.forEach(r => painted[r] = stroke.value ? 0 : 1); recount(); scheduleRedraw(); } stroke = null; };
  C.undo = () => {
    const e = undo.pop(); if (!e) return;
    e.regs.forEach(r => painted[r] = e.value ? 0 : 1);
    recount(); persist(); redrawProgress(); updateLists();
  };
  C.toggleDone = () => { S.showDone = !S.showDone; store.set('pbnShowDone', S.showDone); redrawProgress(); updateTools(); };
  C.clearHighlight = () => { S.highlight = null; redrawProgress(); updateLists(); };
  C.onTheme = () => redrawProgress();
  C.onLang = () => { syncControls(); freeRenders(); if (R) C.showView(); else updateLists(); };

  // ---------------------------------------------------------------- side lists
  function updateTools() {
    const prog = S.view === 'progress' && !!R;
    $('#progTools').hidden = !prog;
    $('#doneBtn').classList.toggle('on', S.showDone);
    $('#hlOff').hidden = S.highlight === null;
    $('#undoBtn').disabled = !undo.length;
  }
  function updateTotals() {
    if (!R || !painted) return;
    const d = paintedPerColor.reduce((a, b) => a + b, 0), pct = Math.round(d / Math.max(1, R.nRegions) * 100);
    $('#pTotalBar').style.width = pct + '%';
    $('#pTotalText').textContent = `${d} / ${R.nRegions} ${t('areasPainted')} (${pct}%)`;
    setStatus(S.view === 'progress' ? `${pct}% ${t('pctDone')}` : '');
    $('#undoBtn').disabled = !undo.length;
    if (S.view === 'progress') $$('#pColours .item').forEach(row => {
      const i = +row.dataset.i, bar = row.querySelector('.bar i');
      row.querySelector('.cnt').textContent = `${paintedPerColor[i]}/${R.regionsPerColor[i]}`;
      if (bar) bar.style.width = (paintedPerColor[i] / R.regionsPerColor[i] * 100) + '%';
    });
  }
  function updateLists() {
    const prog = S.view === 'progress' && !!R;
    $('#pProgSummary').hidden = !prog; $('#pColourHelp').hidden = !prog;
    $('#pNoColours').hidden = !!R; $('#pCopyBtn').hidden = !R;
    updateTools();
    if (!R) { $('#pStats').innerHTML = ''; $('#pColours').innerHTML = ''; setStatus(''); return; }
    $('#pStats').innerHTML = `<b>${R.nRegions} ${t('areas')}, ${R.palette.length} ${R.paints ? t('paints') : t('colours')}</b><br><span class="muted">${infoLine().split('  ·  ')[0]}</span>`;
    const list = $('#pColours'); list.innerHTML = '';
    R.palette.forEach((col, i) => {
      const row = document.createElement('div');
      row.className = 'item' + (prog ? ' clickable' : '') + (prog && S.highlight === i ? ' sel' : '');
      row.dataset.i = i;
      const [a, b, pct] = pbnKeyLabel(R, i);
      row.innerHTML = `<div class="sw round" style="background:${css(col)};color:${luminance(col) < 0.5 ? '#fff' : '#000'}">${i + 1}</div>
        <div class="txt"><b></b><span></span>${prog ? '<div class="bar"><i></i></div>' : ''}</div><span class="cnt">${R.regionsPerColor[i]}</span>` +
        (prog ? `<button class="mark" title="${t('markColour')}" aria-label="${t('markColour')}">${icon('check')}</button>` : '');
      row.querySelector('b').textContent = a;
      row.querySelector('.txt span').textContent = [b, pct].filter(Boolean).join(' · ');
      if (prog) {
        row.addEventListener('click', e => { if (e.target.closest('.mark')) return; S.highlight = S.highlight === i ? null : i; redrawProgress(); updateLists(); });
        row.querySelector('.mark').addEventListener('click', () => {
          const regs = []; for (let r = 0; r < R.nRegions; r++) if (R.regColor[r] === i) regs.push(r);
          apply(regs, paintedPerColor[i] < R.regionsPerColor[i] ? 1 : 0);
        });
      }
      list.appendChild(row);
    });
    updateTotals();
  }

  // ---------------------------------------------------------------- export
  C.exportPng = () => {
    if (!R) return;
    busy(true);
    setTimeout(() => {
      const painted = S.view === 'preview';
      download(painted ? renderPbnPainted(R, 3000) : renderPbnSheet(R, App.imgName, infoLine(), 3000),
               `${safeName(App.imgName)}_${t(painted ? 'fileSuffixPainted' : 'fileSuffixSheet')}.png`);
      busy(false);
    }, 30);
  };
  C.print = () => {
    if (!R) return;
    busy(true);
    setTimeout(() => printPages(emit => renderPbnPrintPages(R, App.imgName, infoLine(), S.paper).pages.forEach(p => emit(p.canvas, p.landscape)), S.paper), 30);
  };
  function copyList() {
    if (!R) return;
    const lines = [`${t('pbnTitle')} – ${infoLine()}`, ''];
    R.palette.forEach((c, i) => { const [a, b] = pbnKeyLabel(R, i); lines.push(`${i + 1}.  ${a}${b ? ' (' + b + ')' : ''}${R.paints ? '  ' + hex(c) : ''}  –  ${R.regionsPerColor[i]} ${t('areas')}`); });
    copyText(lines.join('\n'), $('#pCopyBtn'));
  }

  C.init = () => {
    $('#presetSel').addEventListener('change', e => { S.preset = e.target.value; syncControls(); C.changed(); });
    segment('#orientSeg', v => { S.orient = v; C.changed(); });
    segment('#paperSeg', v => { S.paper = v; C.changed(false); });
    $('#useStash').addEventListener('change', e => { S.useStash = e.target.checked; C.changed(false); });
    $('#openStash').addEventListener('click', () => Panels.toggle('p-stash', true));
    $('#p-pbn .resetAll').addEventListener('click', () => { Object.assign(S, { pVivid: 1.1, pContrast: 1, pHighlights: 0, pShadows: 0 }); syncControls(); C.changed(); });
    $('#pClearAll').addEventListener('click', () => { if (R && confirm(t('confirmClear'))) apply([...painted.keys()], 0); });
    $('#pCopyBtn').addEventListener('click', copyList);
  };
  C.setView = v => { S.view = v; if (v !== 'progress') S.highlight = null; C.showView(); touchProject(); };
  return C;
})();
