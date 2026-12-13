// ===================================================================
// CraftDora – rendering helpers shared by every craft
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, "Helvetica Neue", Arial, sans-serif';
const MAX_AREA = 16e6;   // keep canvases within the limits of every browser (incl. Safari / iPad)

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

/** The small grey “Made with CraftDora” label every export carries. corner: 'br' | 'bl'. */
function madeWith(x, W, H, px, inset, corner = 'br') {
  x.save();
  x.font = `${Math.round(px)}px ${FONT}`; x.fillStyle = 'rgba(0,0,0,0.38)';
  x.textBaseline = 'alphabetic'; x.textAlign = corner === 'bl' ? 'left' : 'right';
  x.fillText(t('madeWith'), corner === 'bl' ? inset : W - inset, H - inset);
  x.restore();
}

