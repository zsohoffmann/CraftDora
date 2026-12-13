// ===================================================================
// CraftDora studio – shared UI: icons, storage, start screen, workspace stage,
// floating panels, crop editor, controls, export helpers
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// ---------------------------------------------------------------- line icons (24 × 24)
const ICONS = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8.5 8.5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.6v.1"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  grip: '<g fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></g>',
  chevDown: '<path d="m6 9 6 6 6-6"/>', chevRight: '<path d="m9 6 6 6-6 6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  grid: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  checkSquare: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12.3 2.5 2.5 4.8-5.3"/>',
  dot: '<path d="m7 7 10 10M17 7 7 17"/>',
  fill: '<path d="m4.5 11.5 7-7 7 7-7 7z"/><path d="M4.5 11.5h14"/><path d="M20 15s1.8 2 1.8 3.2a1.8 1.8 0 0 1-3.6 0C18.2 17 20 15 20 15z"/>',
  hand: '<path d="M8 12.5V6a1.5 1.5 0 0 1 3 0v5"/><path d="M11 10.5V4.8a1.5 1.5 0 0 1 3 0v5.7"/><path d="M14 10.5V6.3a1.5 1.5 0 0 1 3 0v6.2"/><path d="M17 11a1.5 1.5 0 0 1 3 0v3.5a6.5 6.5 0 0 1-6.5 6.5H13c-2.2 0-3.6-.8-5-2.6l-3.4-4.3a1.6 1.6 0 0 1 2.4-2.1L8 12.5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  hlOff: '<circle cx="12" cy="12" r="8"/><path d="m6.4 6.4 11.2 11.2"/>',
  minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  list: '<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20"/><rect x="3.5" y="5" width="3" height="3" rx=".6"/><rect x="3.5" y="10.5" width="3" height="3" rx=".6"/><rect x="3.5" y="16" width="3" height="3" rx=".6"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 2-.9 2-1.9s-.9-1.5-.9-2.5.9-1.5 1.9-1.5h2a4 4 0 0 0 4-4c0-4-4-7.1-9-7.1z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10" cy="7.2" r="1.1"/><circle cx="14.8" cy="7.6" r="1.1"/>',
  download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  upload: '<path d="M12 16V5"/><path d="m7 10 5-5 5 5"/><path d="M5 20h14"/>',
  printer: '<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  dropper: '<path d="m13.5 6.5 4 4"/><path d="M16 4a2.1 2.1 0 0 1 3 3l-2.2 2.3-3-3z"/><path d="m14.5 8-8.3 8.3-.9 2.9 2.9-.9 8.3-8.3"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5"/>',
  coffee: '<path d="M4.5 9.5h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.2a2.4 2.4 0 0 1 0 4.8h-1.5"/><path d="M8.5 3.5c-.7 1 .7 1.6 0 2.8M12.5 3.5c-.7 1 .7 1.6 0 2.8"/>',
  layoutReset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v4h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  pencil: '<path d="m4.5 19.5 3.8-.9L19 7.9 16.1 5 5.4 15.7z"/>',
};
function fillIcons(root = document) {
  root.querySelectorAll('svg[data-icon]').forEach(s => {
    if (s.dataset.done) return;
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('i');
    s.innerHTML = ICONS[s.dataset.icon] || ''; s.dataset.done = 1;
  });
}
const icon = (name, size) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${size ? ` style="width:${size}px;height:${size}px"` : ''}>${ICONS[name]}</svg>`;

// ---------------------------------------------------------------- illustrations (inline SVG line art)
function drawArt() {
  // cross-stitch: a tulip in X stitches on Aida
  const tulip = ['..p.p.p..', '.ppp.ppp.', '.ppppppp.', '.ppppppp.', '..ppppp..', '....g....', '.gg.g.gg.', '..ggggg..', '....g....'];
  const cs = 12, ox = 110 - 4.5 * cs, oy = 70 - 4.5 * cs;
  let s = '<g fill="currentColor" opacity=".18">';
  for (let y = -1; y <= 9; y++) for (let x = -5; x <= 13; x++) s += `<circle cx="${ox + x * cs}" cy="${oy + y * cs}" r=".9"/>`;
  s += '</g><g stroke-linecap="round" stroke-width="2.6">';
  tulip.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    const col = ch === 'p' ? 'var(--accent)' : 'var(--done)', a = ox + x * cs + 2.5, b = oy + y * cs + 2.5, e = cs - 5;
    s += `<path d="M${a} ${b + e}L${a + e} ${b}M${a} ${b}L${a + e} ${b + e}" stroke="${col}"/>`;
  }));
  s += '</g><path d="M162 36c18 6 22 30 6 44" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3" opacity=".55"/>'
    + '<path d="M150 100 176 74" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".7"/><ellipse cx="174.5" cy="75.5" rx="1.6" ry="3.2" transform="rotate(45 174.5 75.5)" fill="none" stroke="currentColor" opacity=".7"/>';
  $('#artStitch').innerHTML = s;
  // paint by numbers: a landscape, partly painted
  $('#artPbn').innerHTML = `
    <rect x="40" y="18" width="140" height="104" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="1.4" opacity=".95"/>
    <circle cx="140" cy="46" r="13" fill="#e9b949" fill-opacity=".85" stroke="currentColor" stroke-width="1"/>
    <path d="M40 92c22-22 40-26 62-10s36 8 50-6 22-10 28-6v52H40z" fill="#7aa37f" fill-opacity=".75" stroke="currentColor" stroke-width="1"/>
    <path d="M40 104c30-14 52-10 80 2s44 4 60-6v22H40z" fill="none" stroke="currentColor" stroke-width="1"/>
    <path d="M58 54c8-8 18-8 24 0M84 40c6-6 14-6 18 0" fill="none" stroke="currentColor" stroke-width="1"/>
    <g font-family="var(--sans)" font-size="10" fill="currentColor" opacity=".75" text-anchor="middle">
      <text x="72" y="40">1</text><text x="108" y="66">1</text><text x="70" y="116">3</text><text x="150" y="116">4</text><text x="160" y="96">2</text></g>
    <path d="M182 120l16-40" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
    <path d="M196 84c3-8 5-12 6-14l3 1c0 3-1 8-4 15z" fill="var(--accent)" stroke="currentColor" stroke-width="1"/>`;
}
function drawEmptyArt(craft) {
  $('#artEmpty').innerHTML = craft === 'pbn'
    ? `<rect x="22" y="10" width="76" height="60" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="76" cy="28" r="8" fill="#e9b949" fill-opacity=".8" stroke="currentColor"/><path d="M22 56c14-12 26-14 38-6s22 4 38-6v26H22z" fill="#7aa37f" fill-opacity=".7" stroke="currentColor"/><text x="44" y="34" font-size="9" text-anchor="middle" fill="currentColor" font-family="var(--sans)">1</text>`
    : (() => { let s = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const on = (x + y) % 3 !== 0 && y > 0 && y < 4; const a = 24 + x * 8, b = 18 + y * 9;
        s += on ? `<path d="M${a} ${b + 6}l6-6M${a} ${b}l6 6" stroke="${(x * y) % 4 ? 'var(--accent)' : 'var(--done)'}" stroke-width="2" stroke-linecap="round"/>` : `<circle cx="${a + 3}" cy="${b + 3}" r=".9" fill="currentColor" opacity=".3"/>`; } return s; })();
}

// ---------------------------------------------------------------- images of projects (IndexedDB) + project list (localStorage)
const idb = (() => {
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('craftdora', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('images');
    r.onsuccess = () => { const d = r.result; d.onclose = () => { dbp = null; }; res(d); };
    r.onerror = () => { dbp = null; rej(r.error); };
  }));
  const once = async (mode, f) => { const d = await db(); return new Promise((res, rej) => {
    const tx = d.transaction('images', mode), rq = f(tx.objectStore('images'));
    tx.oncomplete = () => res(rq && rq.result); tx.onerror = tx.onabort = () => rej(tx.error); }); };
  // a connection Safari closed in the background is reopened once
  const op = async (mode, f) => { try { return await once(mode, f); } catch { dbp = null; return once(mode, f); } };
  return { put: (k, v) => op('readwrite', s => s.put(v, k)), get: k => op('readonly', s => s.get(k)), del: k => op('readwrite', s => s.delete(k)) };
})();
const MAX_PROJECTS = 12;
const Projects = {
  list() { return store.get('projects', []); },
  write(list) {
    list.sort((a, b) => b.updated - a.updated);
    while (list.length > MAX_PROJECTS) idb.del(list.pop().id).catch(() => {});
    while (!store.set('projects', list) && list.length > 1) idb.del(list.pop().id).catch(() => {});
  },
  upsert(p) { const l = this.list().filter(q => q.id !== p.id); l.unshift(p); this.write(l); },
  remove(id) {
    const list = this.list(), gone = list.find(q => q.id === id), rest = list.filter(q => q.id !== id);
    // saved progress belongs to the pattern; forget it when no other project uses the same pattern
    if (gone && gone.progKey && !rest.some(q => q.progKey === gone.progKey)) { try { localStorage.removeItem(LS + gone.progKey); } catch {} }
    this.write(rest); idb.del(id).catch(() => {});
  },
};

// ---------------------------------------------------------------- app state
const App = { craft: null, project: null, img: null, imgId: 0, imgName: '', imgBlob: null };
const CRAFTS = {};
function busy(on) { $('#busy').hidden = !on; }
function showErr(msg) { $('#err').textContent = msg || ''; }

// ---------------------------------------------------------------- theme + language
let themePref = store.get('theme', 'auto');
function applyTheme() {
  if (themePref === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = themePref;
  $$('.themeBtn').forEach(b => { b.title = t('theme' + themePref); b.setAttribute('aria-label', b.title); });
  const dark = themePref === 'dark' || (themePref === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name=theme-color]').content = themePref === 'lavender' ? '#9d85be' : dark ? '#1e1b18' : '#efe8dc';
  if (App.craft && App.craft.onTheme) App.craft.onTheme();
}
function cycleTheme() {
  const order = ['auto', 'light', 'dark'].concat(store.get('lavender', false) ? ['lavender'] : []);
  themePref = order[(order.indexOf(themePref) + 1) % order.length]; store.set('theme', themePref); applyTheme();
}
/** Easter egg: tap the tulip five times to unlock the hidden “lavender door” theme (it then joins the theme button's cycle). */
function initEasterEgg() {
  let taps = [];
  $$('img.appIcon').forEach(im => im.addEventListener('pointerdown', e => {
    e.preventDefault();
    const now = Date.now(); taps = taps.filter(x => now - x < 3000); taps.push(now);
    if (taps.length < 5) return;
    taps = [];
    const first = !store.get('lavender', false);
    store.set('lavender', true);
    themePref = themePref === 'lavender' ? 'auto' : 'lavender'; store.set('theme', themePref); applyTheme();
    if (first) toast(t('lavenderUnlocked'));
  }));
}
let toastTimer = 0;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
}
/** Colour of the workspace background as "r,g,b" – finished parts fade into it. */
function stageRGB() { return getComputedStyle(document.documentElement).getPropertyValue('--stage-dim').trim() || '239,232,220'; }

function applyI18n() {
  document.documentElement.lang = isHu() ? 'hu' : 'en';
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $$('[data-i18n-html]').forEach(el => el.innerHTML = t(el.dataset.i18nHtml));
  $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
  $$('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
  $$('.langSel').forEach(s => s.value = langPref);
  $$('[data-ctl]').forEach(updateCtl);
  applyTheme();
  if (!$('#home').hidden) renderHome();
  if (App.craft) { setCraftLabels(); App.craft.onLang(); updateWorkChrome(); }
}

// ---------------------------------------------------------------- slider controls
function fmt(f, v) {
  switch (f) {
    case 'stitches': return `${Math.round(v)} ${t('stitches')}`;
    case 'int': return String(Math.round(v));
    case 'px': return `${Math.round(v)} px`;
    case 'x': return `${v.toFixed(1)}×`;
    case 'detail': return `${Math.round(v)} / 10`;
    case 'pct1': { const p = Math.round((v - 1) * 100); return (p > 0 ? '+' : '') + p + '%'; }
    case 'pct0': { const p = Math.round(v * 100); return (p > 0 ? '+' : '') + p + '%'; }
  }
  return String(v);
}
/** The settings object and craft a control belongs to. */
function ctlOwner(k) {
  if (k === 'cropZoom') return App.craft || CRAFTS.stitch;
  return /^p[A-Z]/.test(k) ? CRAFTS.pbn : CRAFTS.stitch;
}
function buildCtl(el) {
  const k = el.dataset.ctl;
  el.classList.add('ctl');
  el.innerHTML = `<div class="head"><span class="lbl"></span><span class="val"></span>${el.dataset.def !== undefined ? '<button class="ghost rst"></button>' : ''}</div>
    <input type="range" min="${el.dataset.min}" max="${el.dataset.max}" step="${el.dataset.step}">`;
  const input = el.querySelector('input');
  input.addEventListener('input', () => { const o = ctlOwner(k); o.S[k] = parseFloat(input.value); updateCtl(el); o.changed(); });
  const rst = el.querySelector('.rst');
  if (rst) rst.addEventListener('click', () => { const o = ctlOwner(k); o.S[k] = parseFloat(el.dataset.def); updateCtl(el); o.changed(); });
}
function updateCtl(el) {
  const k = el.dataset.ctl, o = ctlOwner(k), v = o.S[k];
  el.querySelector('.lbl').textContent = (o.ctlLabel && o.ctlLabel(k)) || t(el.dataset.label);
  el.querySelector('.val').textContent = fmt(el.dataset.fmt, v);
  el.querySelector('input').value = v;
  const rst = el.querySelector('.rst');
  if (rst) { rst.textContent = t('reset'); rst.disabled = Math.abs(v - parseFloat(el.dataset.def)) < 0.001; }
}
function segment(id, onChange) {
  $(id).querySelectorAll('button').forEach(b => b.addEventListener('click', () => { onChange(b.dataset.v); selSeg(id, b.dataset.v); }));
}
function selSeg(id, v) { $(id).querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === v)); }

// ---------------------------------------------------------------- the workspace stage: pan, pinch-zoom, marking
const Stage = {
  el: null, content: null, s: 1, tx: 0, ty: 0, w: 0, h: 0, fitS: 1, panTool: false, space: false,
  init() {
    this.el = $('#stage'); this.content = $('#content');
    const ptrs = this.ptrs = new Map(); let pinch = null, pan = null, marking = false, tap = null;
    const el = this.el;
    const startPinch = () => {
      const [a, b] = [...ptrs.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: this.s, tx: this.tx, ty: this.ty };
    };
    el.addEventListener('pointerdown', e => {
      if (!this.w) return;
      el.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {
        if (marking) { App.craft.markCancel(); marking = false; }
        tap = null; pan = null; startPinch(); return;
      }
      if (ptrs.size > 2) return;
      const canMark = App.craft && App.craft.canMark() && !this.panTool && !this.space && e.button === 0;
      if (canMark) { marking = true; tap = { x: e.clientX, y: e.clientY, id: e.pointerId }; App.craft.markStart(e); el.classList.add('marking'); }
      else { pan = { x: e.clientX, y: e.clientY, tx: this.tx, ty: this.ty }; el.classList.add('panning'); }
    });
    el.addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      p.x = e.clientX; p.y = e.clientY;
      if (pinch && ptrs.size >= 2) {
        const [a, b] = [...ptrs.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const s = this.clampS(pinch.s * d / pinch.d), r = this.el.getBoundingClientRect();
        // keep the content point under the original midpoint under the current midpoint
        const cx = (pinch.mx - r.left - pinch.tx) / pinch.s, cy = (pinch.my - r.top - pinch.ty) / pinch.s;
        this.s = s; this.tx = mx - r.left - cx * s; this.ty = my - r.top - cy * s; this.apply();
      } else if (pan) { this.tx = pan.tx + e.clientX - pan.x; this.ty = pan.ty + e.clientY - pan.y; this.apply(); }
      else if (marking) {
        if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
        App.craft.markMove(e);
      }
    });
    const end = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (marking) { marking = false; App.craft.markEnd(e, !!tap && e.type === 'pointerup'); tap = null; }
      if (ptrs.size === 1 && pinch) { const [q] = [...ptrs.values()]; pan = { x: q.x, y: q.y, tx: this.tx, ty: this.ty }; pinch = null; }
      else if (!ptrs.size) { pan = null; pinch = null; }
      if (!ptrs.size) el.classList.remove('panning', 'marking');
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', e => {
      if (!this.w) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) this.zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0025) * (e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 50 ? 4 : 1)), e.clientX, e.clientY);
      else { const k = e.deltaMode ? 30 : 1; this.tx -= e.deltaX * k; this.ty -= e.deltaY * k; this.apply(); }
    }, { passive: false });
    // Safari trackpad pinch
    let gs = 1;
    // (on iPhone/iPad the same pinch also arrives as pointers – those are handled above)
    el.addEventListener('gesturestart', e => { e.preventDefault(); gs = 1; });
    el.addEventListener('gesturechange', e => { e.preventDefault(); if (ptrs.size) return; this.zoomAt(e.scale / gs, e.clientX, e.clientY); gs = e.scale; });
    window.addEventListener('resize', () => { if (this.w && this.autoFit) this.fit(); });
  },
  clampS(s) { return Math.min(Math.max(s, this.fitS * 0.4, 0.02), Math.max(this.fitS * 2, this.maxS || 4)); },
  /** Puts a node (canvas or layered sheet) of natural size w × h on the stage. */
  set(node, w, h, opts = {}) {
    const sizeChanged = w !== this.w || h !== this.h;
    this.content.replaceChildren(node);
    this.content.classList.toggle('pixelated', !!opts.pixelated);
    this.w = w; this.h = h; this.maxS = opts.maxS || 4;
    if (sizeChanged || opts.fit) this.fit(); else { this.fitS = this.computeFit(); this.apply(); }
  },
  clear() { this.content.replaceChildren(); this.w = this.h = 0; this.apply(); },
  /** Free area for fitting: leaves room for the bars and for open side panels (when there is space for both). */
  insets() {
    const small = innerWidth <= 720, m = { l: 14, r: 14, t: small ? 66 : 72, b: small ? 82 : 86 };
    if (small) return m;
    let l = m.l, r = m.r;
    $$('.panel').forEach(p => {
      if (p.hidden) return;
      const b = p.getBoundingClientRect();
      if (b.right < innerWidth * 0.45) l = Math.max(l, b.right + 14);
      else if (b.left > innerWidth * 0.55) r = Math.max(r, innerWidth - b.left + 14);
    });
    if (innerWidth - l - r >= innerWidth * 0.4) { m.l = l; m.r = r; }
    return m;
  },
  computeFit() {
    const r = this.el.getBoundingClientRect(), m = this.insets();
    return Math.min((r.width - m.l - m.r) / this.w, (r.height - m.t - m.b) / this.h, 2);
  },
  fit() {
    if (!this.w) return;
    const r = this.el.getBoundingClientRect(), m = this.insets();
    this.fitS = this.s = this.computeFit();
    this.tx = m.l + (r.width - m.l - m.r - this.w * this.s) / 2;
    this.ty = m.t + (r.height - m.t - m.b - this.h * this.s) / 2;
    this.autoFit = true; this.apply();
  },
  zoomAt(f, cx, cy) {
    if (!this.w) return;
    const r = this.el.getBoundingClientRect();
    if (cx === undefined) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const s = this.clampS(this.s * f), px = cx - r.left, py = cy - r.top;
    this.tx = px - (px - this.tx) * s / this.s; this.ty = py - (py - this.ty) * s / this.s; this.s = s; this.apply();
  },
  apply() {
    if (this.w) this.autoFit = Math.abs(this.s - this.fitS) < 1e-6 && this.autoFit;
    // keep at least a corner of the picture on screen
    const r = this.el.getBoundingClientRect();
    if (this.w) {
      const cw = this.w * this.s, ch = this.h * this.s, keep = 80;
      this.tx = Math.min(Math.max(this.tx, keep - cw), r.width - keep);
      this.ty = Math.min(Math.max(this.ty, keep - ch), r.height - keep);
    }
    this.content.style.transform = `translate(${this.tx}px, ${this.ty}px) scale(${this.s})`;
    $('#zoomPct').textContent = this.w ? Math.round(this.s / this.fitS * 100) + '%' : '–';
  },
};

// ---------------------------------------------------------------- floating panels
const Panels = {
  state: store.get('panels', {}), z: 30,
  mobile: () => innerWidth <= 720,
  mobileOpen: null,
  key(id) { return App.craft.id + ':' + id; },
  st(id) { return this.state[this.key(id)] || (this.state[this.key(id)] = {}); },
  save() { store.set('panels', this.state); },
  applies(el) { return App.craft && el.dataset.crafts.split(' ').includes(App.craft.id); },
  isOpen(el) {
    if (!this.applies(el)) return false;
    if (this.mobile()) return this.mobileOpen === el.id;
    const st = this.st(el.id);
    return st.hidden === undefined ? !el.dataset.defaultHidden : !st.hidden;
  },
  defaultPos(el) {
    const w = el.offsetWidth || 312, top = 72;
    switch (el.dataset.pos) {
      case 'right': return { x: innerWidth - w - 14, y: top };
      case 'center': return { x: Math.max(14, (innerWidth - w) / 2), y: top + 20 };
      default: return { x: 14, y: top };
    }
  },
  place(el) {
    if (this.mobile()) { el.style.left = el.style.top = el.style.maxHeight = ''; return; }
    const st = this.st(el.id), d = this.defaultPos(el);
    let x = st.x !== undefined ? st.x : d.x, y = st.y !== undefined ? st.y : d.y;
    const w = el.offsetWidth || 312;
    x = Math.min(Math.max(x, 60 - w), innerWidth - 60); y = Math.min(Math.max(y, 4), innerHeight - 60);
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.maxHeight = `calc(100dvh - ${Math.round(y) + 96}px)`;
  },
  layout() {
    $$('.panel').forEach(el => {
      const open = this.isOpen(el);
      el.hidden = !open;
      if (!open) return;
      el.classList.toggle('collapsed', !this.mobile() && !!this.st(el.id).collapsed);
      this.place(el);
    });
    $$('#toolbar [data-panel]').forEach(b => {
      const p = $('#' + b.dataset.panel);
      b.hidden = !this.applies(p);
      b.classList.toggle('on', !b.hidden && this.isOpen(p));
    });
  },
  toggle(id, force) {
    const el = $('#' + id), open = force !== undefined ? force : !this.isOpen(el);
    if (this.mobile()) this.mobileOpen = open ? id : null;
    else { const st = this.st(id); st.hidden = !open; if (open) st.collapsed = false; this.save(); }
    if (open) el.style.zIndex = ++this.z;
    this.layout();
  },
  /** Puts every panel back to its default place and size (all crafts). */
  reset() {
    this.state = {}; this.save(); this.mobileOpen = null;
    $$('.panel').forEach(el => { el.style.zIndex = ''; el.style.maxHeight = ''; });
    if (App.craft) { this.layout(); Stage.fit(); }
  },
  init() {
    $$('.panel').forEach(el => {
      const head = el.querySelector('header');
      el.querySelector('.close').addEventListener('click', () => this.toggle(el.id, false));
      el.querySelector('.collapse').addEventListener('click', () => {
        const st = this.st(el.id); st.collapsed = !st.collapsed; this.save(); this.layout();
      });
      el.addEventListener('pointerdown', () => { el.style.zIndex = ++this.z; }, true);
      let drag = null;
      head.addEventListener('pointerdown', e => {
        if (this.mobile() || e.target.closest('button')) return;
        head.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, y: e.clientY, l: el.offsetLeft, t: el.offsetTop, moved: false };
      });
      head.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        drag.moved = true; el.classList.add('dragging');
        const st = this.st(el.id); st.x = drag.l + dx; st.y = drag.t + dy; this.place(el);
      });
      const up = () => {
        if (!drag) return;
        if (!drag.moved) { const st = this.st(el.id); st.collapsed = !st.collapsed; this.layout(); }   // tap on the title folds
        drag = null; el.classList.remove('dragging'); this.save();
      };
      head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
    });
    $$('#toolbar [data-panel]').forEach(b => b.addEventListener('click', () => this.toggle(b.dataset.panel)));
    let wasMobile = this.mobile();
    window.addEventListener('resize', () => { if (wasMobile !== this.mobile()) { wasMobile = this.mobile(); this.mobileOpen = null; } if (App.craft) this.layout(); });
  },
};

// ---------------------------------------------------------------- crop editor (shared by every craft)
const Crop = {
  c: null, scale: 1, drag: null,
  current() { const S = App.craft.S; return App.img ? cropRect(App.img.width, App.img.height, App.craft.cropAspect(), S.cropX, S.cropY, S.cropZoom) : null; },
  locked() { return App.craft.S.view === 'progress'; },
  draw() {
    const img = App.img;
    $('#cropBox').hidden = !img; $('#dropHint').hidden = !!img;
    const cr = img && this.current();
    $('#cropZoomCtl').hidden = $('#cropHint').hidden = !cr;
    if (!img) return;
    $('#imgName').textContent = App.imgName;
    const maxW = 278, maxH = 168, c = this.c;
    this.scale = Math.min(maxW / img.width, maxH / img.height);
    const w = Math.round(img.width * this.scale), h = Math.round(img.height * this.scale), dpr = window.devicePixelRatio || 1;
    c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.drawImage(img, 0, 0, w, h);
    if (cr) {
      const rx = cr.x * this.scale, ry = cr.y * this.scale, rw = cr.w * this.scale, rh = cr.h * this.scale, circle = App.craft.cropCircle();
      x.save(); x.beginPath(); x.rect(0, 0, w, h);
      if (circle) x.arc(rx + rw / 2, ry + rh / 2, rw / 2, 0, Math.PI * 2, true); else { x.moveTo(rx, ry); x.lineTo(rx, ry + rh); x.lineTo(rx + rw, ry + rh); x.lineTo(rx + rw, ry); x.closePath(); }
      x.fillStyle = 'rgba(0,0,0,0.5)'; x.fill('evenodd');
      x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath();
      if (circle) x.arc(rx + rw / 2, ry + rh / 2, rw / 2, 0, Math.PI * 2); else x.rect(rx, ry, rw, rh);
      x.stroke(); x.restore();
    }
    c.classList.toggle('locked', !cr || this.locked());
  },
  init() {
    const c = this.c = $('#cropCanvas');
    c.addEventListener('pointerdown', e => {
      const cr = this.current(); if (!cr || this.locked()) return;
      c.setPointerCapture(e.pointerId);
      const img = App.img;
      this.drag = { x: e.clientX, y: e.clientY, cx: (cr.x + cr.w / 2) / img.width, cy: (cr.y + cr.h / 2) / img.height, hx: cr.w / img.width / 2, hy: cr.h / img.height / 2 };
    });
    c.addEventListener('pointermove', e => {
      if (!this.drag) return;
      const d = this.drag, S = App.craft.S, w = App.img.width * this.scale, h = App.img.height * this.scale;
      S.cropX = Math.min(Math.max(d.cx + (e.clientX - d.x) / w, d.hx), 1 - d.hx);
      S.cropY = Math.min(Math.max(d.cy + (e.clientY - d.y) / h, d.hy), 1 - d.hy);
      this.draw(); App.craft.changed(false);
    });
    ['pointerup', 'pointercancel'].forEach(ev => c.addEventListener(ev, () => this.drag = null));
  },
};

// ---------------------------------------------------------------- loading photos and projects
function decodeImage(blob) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(blob), im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); res(im); }; im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('decode')); };
    im.src = url;
  });
}
const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let loadToken = 0;
async function loadFile(file) {
  if (!file || !App.craft) return;
  const my = ++loadToken, craft = App.craft;
  let im;
  try { im = await decodeImage(file); } catch { if (my === loadToken) showErr(t('openError')); return; }
  if (my !== loadToken || App.craft !== craft) return;
  saveProjectNow();
  showErr('');
  App.img = im; App.imgId++; App.imgName = (file.name || t('untitled')).replace(/\.[^.]+$/, '');
  const now = Date.now();
  App.project = { id: newId(), craft: App.craft.id, name: App.imgName, created: now, updated: now, thumb: '', settings: {}, pct: 0 };
  idb.put(App.project.id, file).catch(() => { App.project.noImage = true; });
  App.craft.newImage();
  updateWorkChrome();
}
async function openProject(p) {
  enterCraft(p.craft);
  const my = ++loadToken, craft = App.craft, project = App.project = Object.assign({}, p);
  App.imgName = p.name;
  App.craft.applySettings(p.settings || {});
  updateWorkChrome();
  let blob = null, im = null;
  try { blob = await idb.get(p.id); } catch {}
  const stale = () => my !== loadToken || App.craft !== craft || App.project !== project;
  if (stale()) return;
  if (!blob) { showErr(t('imageMissing')); App.project = null; updateWorkChrome(); return; }
  try { im = await decodeImage(blob); } catch { if (!stale()) showErr(t('openError')); return; }
  if (stale()) return;
  App.img = im; App.imgId++;
  App.craft.regenerate();
  updateWorkChrome();
}
let projTimer = 0;
/** Writes the pending project save at once (before switching project, craft or screen). */
function saveProjectNow() {
  if (!projTimer) return;
  clearTimeout(projTimer); projTimer = 0;
  const p = App.project;
  if (!p || !App.img || p.noImage || !App.craft) return;
  p.settings = App.craft.settingsSnapshot(); p.pct = App.craft.progressPct(); p.progKey = App.craft.progressKey(); p.updated = Date.now();
  Projects.upsert(p);
}
/** Saves the current project (settings, thumbnail, progress) to the recent list – debounced. */
function touchProject(thumbCanvas) {
  if (!App.project || !App.img || App.project.noImage) return;
  if (thumbCanvas) App.project.thumb = makeThumb(thumbCanvas);
  clearTimeout(projTimer);
  projTimer = setTimeout(() => {
    projTimer = 0;
    if (!App.project) return;
    App.project.settings = App.craft.settingsSnapshot();
    App.project.pct = App.craft.progressPct();
    App.project.progKey = App.craft.progressKey();
    App.project.updated = Date.now();
    Projects.upsert(App.project);
  }, 400);
}
function makeThumb(src) {
  const W = 320, H = 240, c = mkCanvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#f4efe6'; x.fillRect(0, 0, W, H);
  const s = Math.max(W / src.width, H / src.height) * 0.92, w = src.width * s, h = src.height * s;
  x.imageSmoothingQuality = 'high';
  x.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
  return c.toDataURL('image/jpeg', 0.72);
}

// ---------------------------------------------------------------- start screen
function renderHome() {
  const list = Projects.list(), box = $('#recents');
  box.innerHTML = '';
  if (!list.length) { box.innerHTML = `<div class="empty-recents">${t('noRecents')}</div>`; return; }
  const locale = isHu() ? 'hu-HU' : 'en-GB';
  for (const p of list) {
    const b = document.createElement('button');
    b.className = 'proj';
    const date = new Date(p.updated).toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    b.innerHTML = `<span class="th"></span><span class="meta"><b></b><span>${t(p.craft === 'pbn' ? 'craftPbn' : 'craftStitch')} · ${date}${p.pct ? ` · ${p.pct}% ${t('pctDone')}` : ''}</span></span>
      <span class="del" role="button" tabindex="0" title="${t('removeProject')}" aria-label="${t('removeProject')}"><span>${icon('x')}</span></span>`;
    if (p.thumb) b.querySelector('.th').style.backgroundImage = `url(${p.thumb})`;
    b.querySelector('b').textContent = p.name || t('untitled');
    b.addEventListener('click', e => {
      if (e.target.closest('.del')) {
        e.stopPropagation();
        if (confirm(t('confirmRemove').replace('{name}', p.name || t('untitled')))) { Projects.remove(p.id); renderHome(); }
        return;
      }
      go(p.craft, p);
    });
    box.appendChild(b);
  }
}

// ---------------------------------------------------------------- switching between start screen and workspaces
function setCraftLabels() {
  const c = App.craft;
  $('#craftName').textContent = t(c.id === 'pbn' ? 'craftPbn' : 'craftStitch');
  $('#viewSeg').querySelectorAll('button').forEach(b => { b.querySelector('.lbl-wide').textContent = t(c.viewLabels[b.dataset.v]); b.title = b.querySelector('.lbl-wide').textContent; });
}
function updateWorkChrome() {
  const has = !!App.img;
  $('#projTitle').textContent = has || App.project ? App.imgName : t(App.craft.id === 'pbn' ? 'craftPbn' : 'craftStitch');
  $('#craftName').hidden = !has;
  $('#emptyState').hidden = has;
  $('#pngBtn').disabled = $('#printBtn').disabled = !App.craft.hasResult();
  Crop.draw();
}
function enterCraft(id) {
  loadToken++;
  if (App.craft) { saveProjectNow(); if (App.craft.leave) App.craft.leave(); }
  App.craft = CRAFTS[id]; App.img = null; App.project = null; App.imgName = '';
  $('#home').hidden = true; $('#work').hidden = false; $('#work').dataset.craft = id;
  $(`#${App.craft.panelId} .imgSlot`).appendChild($('#imageBlock'));
  $$('[data-for]').forEach(el => el.hidden = el.dataset.for !== id);
  drawEmptyArt(id);
  showErr('');
  Stage.clear();
  App.craft.enter();
  setCraftLabels();
  Panels.mobileOpen = null; Panels.layout();
  $$('[data-ctl]').forEach(updateCtl);
  updateWorkChrome();
}
function goHome() {
  loadToken++;
  if (App.craft) { touchProject(); saveProjectNow(); if (App.craft.leave) App.craft.leave(); }
  App.craft = null; App.img = null; App.project = null;
  $('#work').hidden = true; $('#home').hidden = false;
  renderHome();
}
/** Navigation with history, so the browser's Back button (and the iPad swipe) returns to the start screen. */
function go(craft, project) {
  try {
    if (history.state && history.state.craft) history.replaceState({ craft }, '', '#' + craft);
    else history.pushState({ craft }, '', '#' + craft);
  } catch {}
  if (project) openProject(project); else enterCraft(craft);
}

// ---------------------------------------------------------------- export helpers
function download(canvas, name) {
  canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
}
const safeName = s => (s || 'craftdora').replace(/[\\/:*?"<>|]+/g, '_');
/**
 * Prints full-page images. produce(emit) draws the pages and calls emit(canvas, landscape) for each;
 * every page is turned into an image at once and its canvas freed, so long charts also print on tablets.
 * Landscape pages are turned to portrait. paper: 'a4' | 'a3'.
 */
function printPages(produce, paper = 'a4') {
  const [mw, mh] = paper === 'a3' ? [297, 420] : [210, 297];
  $('#pageStyle').textContent = `@media print { @page { size: ${paper === 'a3' ? 'A3' : 'A4'}; margin: 0; } #printRoot img { width: ${mw}mm; height: ${mh}mm; } }`;
  const root = $('#printRoot'); root.innerHTML = '';
  const imgs = [];
  try {
    produce((c, landscape) => {
      let src = c;
      if (landscape) { src = mkCanvas(c.height, c.width); const x = src.getContext('2d'); x.translate(src.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); c.width = 0; }
      const im = new Image(); im.src = src.toDataURL('image/png'); src.width = 0;
      root.appendChild(im); imgs.push(im);
    });
  } catch (e) { console.error(e); root.innerHTML = ''; busy(false); showErr(t('printError')); return; }
  Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve()))
    .then(() => { busy(false); window.print(); });
}
async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  const lbl = btn.querySelector('span'); lbl.textContent = t('copied'); setTimeout(() => lbl.textContent = t('copy'), 1500);
}
function setStatus(text) { const s = $('#status'); s.hidden = !text; s.textContent = text || ''; }
