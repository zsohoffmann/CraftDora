// ===================================================================
// CraftDora studio – start-up and global wiring
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================
function init() {
  initDMC(DMC_RAW);
  fillIcons(); drawArt();
  $$('img.appIcon').forEach(im => im.src = $('link[rel=icon]').href);
  $$('[data-ctl]').forEach(buildCtl);
  Stage.init(); Panels.init(); Crop.init();
  CRAFTS.stitch.init(); CRAFTS.pbn.init(); Stash.init();

  // start screen
  $$('.craft').forEach(b => b.addEventListener('click', () => go(b.dataset.craft)));
  $('#homeBtn').addEventListener('click', () => { if (history.state && history.state.craft) history.back(); else goHome(); });
  window.addEventListener('popstate', () => {
    const craft = (location.hash || '').slice(1);
    if (CRAFTS[craft]) { if (!App.craft || App.craft.id !== craft) enterCraft(craft); } else goHome();
  });

  // preferences
  $$('.langSel').forEach(s => s.addEventListener('change', e => { langPref = e.target.value; store.set('lang', langPref); applyI18n(); Stash.onLang(); }));
  $$('.themeBtn').forEach(b => b.addEventListener('click', cycleTheme));
  initEasterEgg();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  $$('.aboutBtn').forEach(b => b.addEventListener('click', () => $('#aboutDlg').showModal()));
  $('#resetLayout').addEventListener('click', () => { Panels.reset(); toast(t('layoutResetDone')); });
  $('#aboutClose').addEventListener('click', () => $('#aboutDlg').close());

  // workspace toolbar
  $$('.openBtn').forEach(b => b.addEventListener('click', () => $('#file').click()));
  $('#file').addEventListener('change', e => { loadFile(e.target.files[0]); e.target.value = ''; });
  segment('#viewSeg', v => App.craft && App.craft.setView(v));
  $('#zoomIn').addEventListener('click', () => Stage.zoomAt(1.4));
  $('#zoomOut').addEventListener('click', () => Stage.zoomAt(1 / 1.4));
  $('#zoomPct').addEventListener('click', () => Stage.fit());
  $('#panBtn').addEventListener('click', () => { Stage.panTool = !Stage.panTool; $('#panBtn').classList.toggle('on', Stage.panTool); });
  $('#undoBtn').addEventListener('click', () => App.craft.undo());
  $('#doneBtn').addEventListener('click', () => App.craft.toggleDone());
  $('#hlOff').addEventListener('click', () => App.craft.clearHighlight());
  $('#pngBtn').addEventListener('click', () => App.craft.exportPng());
  $('#printBtn').addEventListener('click', () => App.craft.print());
  window.addEventListener('afterprint', () => { $('#printRoot').innerHTML = ''; });

  // drag & drop a photo onto the workspace
  const st = $('#stage');
  window.addEventListener('dragover', e => { e.preventDefault(); if (App.craft) st.classList.add('drop'); });
  window.addEventListener('dragleave', e => { if (!e.relatedTarget) st.classList.remove('drop'); });
  window.addEventListener('drop', e => {
    e.preventDefault(); st.classList.remove('drop');
    if (!App.craft) return;
    const f = [...(e.dataTransfer.files || [])].find(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    if (f) loadFile(f);
  });

  // keyboard
  const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox';
  window.addEventListener('keydown', e => {
    if (!App.craft || $('#work').hidden || typing(e) || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (e.metaKey || e.ctrlKey) {
      if (k === 'o') { e.preventDefault(); $('#file').click(); }
      if (App.craft.S.view !== 'progress' || !App.craft.hasResult()) return;
      if (k === 'z') { e.preventDefault(); App.craft.undo(); }
      if (k === 'k') { e.preventDefault(); App.craft.toggleDone(); }
      return;
    }
    if (k === '+' || k === '=') Stage.zoomAt(1.25);
    else if (k === '-') Stage.zoomAt(0.8);
    else if (k === '0') Stage.fit();
    else if (k === ' ' && !e.repeat && (e.target === document.body || e.target.closest('#stage'))) { Stage.space = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', e => { if (e.key === ' ') Stage.space = false; });

  applyI18n();
  const craft = (location.hash || '').slice(1);
  try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  goHome();
  if (CRAFTS[craft]) go(craft);
}
init();
