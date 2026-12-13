// ===================================================================
// CraftDora studio – the user's own paint stash (there is no open paint-colour database)
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================
const PAINT_TYPES = ['acrylic', 'oil', 'watercolour', 'gouache', 'other'];
const paintTypeName = type => type ? t('type' + type) : '';
const hexToRgb = h => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

const Stash = {
  editing: null,
  list() { return store.get('paints', []); },
  write(l) { store.set('paints', l); this.render(); CRAFTS.pbn.stashChanged(); },
  /** Paints with colour data for matching. */
  forMatching() { return this.list().map(p => { const rgb = hexToRgb(p.hex); return Object.assign({}, p, { rgb, lab: rgbToLab(...rgb) }); }); },
  render() {
    const l = this.list(), box = $('#stashList');
    box.innerHTML = '';
    $('#stashEmpty').hidden = l.length > 0;
    $('#stashExport').disabled = !l.length;
    for (const p of l) {
      const row = document.createElement('div');
      row.className = 'item' + (this.editing === p.id ? ' sel' : '');
      row.innerHTML = `<div class="sw round" style="background:${p.hex}"></div><div class="txt"><b></b><span></span></div>
        <button class="ghost edit" title="${t('editPaint')}" aria-label="${t('editPaint')}">${icon('pencil')}</button>
        <button class="ghost del" title="${t('deletePaint')}" aria-label="${t('deletePaint')}">${icon('trash')}</button>`;
      row.querySelector('b').textContent = p.name || p.hex.toUpperCase();
      row.querySelector('.txt span').textContent = [p.brand, paintTypeName(p.type), p.hex.toUpperCase()].filter(Boolean).join(' · ');
      row.querySelector('.edit').addEventListener('click', () => this.edit(p));
      row.querySelector('.del').addEventListener('click', () => { if (this.editing === p.id) this.resetForm(); this.write(this.list().filter(q => q.id !== p.id)); });
      box.appendChild(row);
    }
  },
  fillTypes() {
    const sel = $('#paintType'), v = sel.value || 'acrylic';
    sel.innerHTML = PAINT_TYPES.map(k => `<option value="${k}">${paintTypeName(k)}</option>`).join('');
    sel.value = v;
  },
  resetForm() {
    this.editing = null; $('#paintName').value = ''; $('#addPaintLbl').textContent = t('addPaint');
    $('#addPaintLbl').dataset.i18n = 'addPaint';
  },
  edit(p) {
    this.editing = p.id;
    $('#paintColor').value = p.hex; $('#paintName').value = p.name || ''; $('#paintBrand').value = p.brand || ''; $('#paintType').value = p.type || 'other';
    $('#addPaintLbl').textContent = t('savePaint'); $('#addPaintLbl').dataset.i18n = 'savePaint';
    this.render();
  },
  submit() {
    const p = { id: this.editing || newId(), name: $('#paintName').value.trim(), brand: $('#paintBrand').value.trim(), hex: $('#paintColor').value.toLowerCase(), type: $('#paintType').value };
    const l = this.list(), i = l.findIndex(q => q.id === p.id);
    if (i >= 0) l[i] = p; else l.push(p);
    this.resetForm(); this.write(l);
  },
  exportJson() {
    const data = { app: 'CraftDora', type: 'paint-stash', version: 1, paints: this.list().map(({ name, brand, hex, type }) => ({ name, brand, hex, type })) };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'craftdora-paints.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
  async importJson(file) {
    try {
      const data = JSON.parse(await file.text());
      const arr = Array.isArray(data) ? data : data.paints;
      if (!Array.isArray(arr)) throw 0;
      const l = this.list(), seen = new Set(l.map(p => (p.name + '|' + p.brand + '|' + p.hex).toLowerCase()));
      let n = 0;
      for (const q of arr) {
        if (!q || typeof q.hex !== 'string' || !/^#?[0-9a-f]{6}$/i.test(q.hex.trim())) continue;
        const p = { id: newId() + n, name: String(q.name || '').slice(0, 60), brand: String(q.brand || '').slice(0, 40),
                    hex: ('#' + q.hex.trim().replace('#', '')).toLowerCase(), type: PAINT_TYPES.includes(q.type) ? q.type : 'other' };
        const k = (p.name + '|' + p.brand + '|' + p.hex).toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k); l.push(p); n++;
      }
      this.write(l);
      alert(t('importDone').replace('{n}', n));
    } catch { alert(t('importError')); }
  },

  // ---- colour picking from a photo
  pickImg: null, pickColor: null, pickScale: 1,
  openPicker() {
    this.pickImg = App.img;
    this.pickColor = null; $('#pickHex').textContent = ''; $('#pickSw').style.background = 'transparent'; $('#pickOk').disabled = true;
    if (!this.pickImg) { $('#pickFile').click(); return; }
    this.drawPicker(); $('#pickDlg').showModal();
  },
  drawPicker() {
    const c = $('#pickCanvas'), im = this.pickImg, maxW = Math.min(480, innerWidth - 80), maxH = innerHeight * 0.55;
    this.pickScale = Math.min(maxW / im.width, maxH / im.height, 1);
    const w = Math.round(im.width * this.pickScale), h = Math.round(im.height * this.pickScale), dpr = window.devicePixelRatio || 1;
    c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(im, 0, 0, w, h);
  },
  pickAt(e) {
    const c = $('#pickCanvas'), r = c.getBoundingClientRect(), im = this.pickImg;
    const px = (e.clientX - r.left) / r.width * im.width, py = (e.clientY - r.top) / r.height * im.height;
    const rad = Math.max(2, Math.round(Math.min(im.width, im.height) / 200)), s = rad * 2 + 1;
    const t2 = mkCanvas(s, s), x = t2.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, px - rad, py - rad, s, s, 0, 0, s, s);
    const d = x.getImageData(0, 0, s, s).data; let rr = 0, gg = 0, bb = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; }
    if (!n) return;
    const col = [rr / n / 255, gg / n / 255, bb / n / 255];
    this.pickColor = hex(col).toLowerCase();
    $('#pickSw').style.background = this.pickColor; $('#pickHex').textContent = this.pickColor.toUpperCase(); $('#pickOk').disabled = false;
    this.drawPicker();
    const cx = $('#pickCanvas').getContext('2d'), mx = px * this.pickScale, my = py * this.pickScale;
    cx.lineWidth = 2; cx.strokeStyle = '#fff'; cx.beginPath(); cx.arc(mx, my, 9, 0, Math.PI * 2); cx.stroke();
    cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(mx, my, 11, 0, Math.PI * 2); cx.stroke();
  },
  init() {
    this.fillTypes(); this.render();
    $('#addPaint').addEventListener('click', () => this.submit());
    $('#paintName').addEventListener('keydown', e => { if (e.key === 'Enter') this.submit(); });
    $('#stashExport').addEventListener('click', () => this.exportJson());
    $('#stashImport').addEventListener('click', () => $('#stashFile').click());
    $('#stashFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) this.importJson(f); });
    $('#pickPhoto').addEventListener('click', () => this.openPicker());
    $('#pickOther').addEventListener('click', () => $('#pickFile').click());
    $('#pickFile').addEventListener('change', async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try { this.pickImg = await decodeImage(f); } catch { alert(t('openError')); return; }
      this.drawPicker(); if (!$('#pickDlg').open) $('#pickDlg').showModal();
    });
    $('#pickCanvas').addEventListener('pointerdown', e => this.pickAt(e));
    $('#pickCancel').addEventListener('click', () => $('#pickDlg').close());
    $('#pickOk').addEventListener('click', () => { if (this.pickColor) $('#paintColor').value = this.pickColor; $('#pickDlg').close(); });
  },
  onLang() { this.fillTypes(); this.render(); $('#addPaintLbl').textContent = t(this.editing ? 'savePaint' : 'addPaint'); },
};
