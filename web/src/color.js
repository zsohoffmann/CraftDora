// ===================================================================
// CraftDora – colour maths shared by every craft
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================

// ---- Colour maths (sRGB 0…1, CIE Lab D65)
function srgbToLin(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
function linToSrgb(v) { v = Math.min(1, Math.max(0, v)); return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; }
function rgbToLab(r, g, b) {
  r = srgbToLin(r); g = srgbToLin(g); b = srgbToLin(b);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function labToRgb(L, a, b) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const inv = t => { const t3 = t * t * t; return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787; };
  const x = inv(fx) * 0.95047, y = inv(fy), z = inv(fz) * 1.08883;
  return [linToSrgb(3.2406 * x - 1.5372 * y - 0.4986 * z),
          linToSrgb(-0.9689 * x + 1.8758 * y + 0.0415 * z),
          linToSrgb(0.0557 * x - 0.2040 * y + 1.0570 * z)];
}
function d2(a, b) { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z; }
const luminance = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
const hex = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;
const keyOf = c => (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255);

/** CIEDE2000 colour difference – the best approximation of how different two colours look. */
function deltaE2000(c1, c2) {
  const rad = Math.PI / 180, p25 = 6103515625;
  const [L1, a1, b1] = c1, [L2, a2, b2] = c2;
  const cBar = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, cBar7 = Math.pow(cBar, 7);
  const g = 0.5 * (1 - Math.sqrt(cBar7 / (cBar7 + p25)));
  const a1p = (1 + g) * a1, a2p = (1 + g) * a2;
  const c1p = Math.hypot(a1p, b1), c2p = Math.hypot(a2p, b2);
  const hue = (b, a) => { if (a === 0 && b === 0) return 0; const h = Math.atan2(b, a) / rad; return h < 0 ? h + 360 : h; };
  const h1p = hue(b1, a1p), h2p = hue(b2, a2p);
  const dLp = L2 - L1, dCp = c2p - c1p;
  let dhp = 0;
  if (c1p * c2p !== 0) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
  const dHp = 2 * Math.sqrt(c1p * c2p) * Math.sin(dhp * rad / 2);
  const lBarP = (L1 + L2) / 2, cBarP = (c1p + c2p) / 2;
  let hBarP = h1p + h2p;
  if (c1p * c2p !== 0) hBarP = Math.abs(h1p - h2p) > 180 ? (h1p + h2p + (h1p + h2p < 360 ? 360 : -360)) / 2 : (h1p + h2p) / 2;
  const t = 1 - 0.17 * Math.cos((hBarP - 30) * rad) + 0.24 * Math.cos(2 * hBarP * rad)
          + 0.32 * Math.cos((3 * hBarP + 6) * rad) - 0.20 * Math.cos((4 * hBarP - 63) * rad);
  const dTheta = 30 * Math.exp(-Math.pow((hBarP - 275) / 25, 2));
  const cBarP7 = Math.pow(cBarP, 7), rc = 2 * Math.sqrt(cBarP7 / (cBarP7 + p25));
  const l50 = (lBarP - 50) * (lBarP - 50);
  const sl = 1 + 0.015 * l50 / Math.sqrt(20 + l50), sc = 1 + 0.045 * cBarP, sh = 1 + 0.015 * cBarP * t;
  const rt = -Math.sin(2 * dTheta * rad) * rc;
  const x = dLp / sl, y = dCp / sc, z = dHp / sh;
  return Math.sqrt(Math.max(0, x * x + y * y + z * z + rt * y * z));
}

// ---- Deterministic RNG (mulberry32)
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }


// ---- Image sampling and adjustments (shared by every craft)
/**
 * The rectangle to crop from the source (top-left origin, pixels): the largest one with the given
 * aspect ratio (width / height), shrunk by zoom and centred on (cx, cy) as far as the image allows.
 * Null aspect = the whole image. Aspect 1 gives the square used by square and circle patterns.
 */
function cropRect(w, h, aspect, cx, cy, zoom) {
  if (!aspect) return null;
  let cw = Math.min(w, h * aspect), ch = cw / aspect;
  cw /= Math.max(1, zoom); ch /= Math.max(1, zoom);
  const x = Math.min(Math.max(cx * w, cw / 2), w - cw / 2) - cw / 2;
  const y = Math.min(Math.max(cy * h, ch / 2), h - ch / 2) - ch / 2;
  return { x, y, w: cw, h: ch };
}

/** Downscales to the target stitch count: supersampling + box average. Returns Float32Array rgb (0…1). */
function sampleImage(img, width, forcedH, crop) {
  const sx = crop ? crop.x : 0, sy = crop ? crop.y : 0;
  const sw = crop ? crop.w : img.width, sh = crop ? crop.h : img.height;
  const w = Math.max(1, width);
  const h = forcedH || Math.max(1, Math.round(sh * w / sw));
  const f = Math.max(1, Math.min(6, Math.floor(sw / w)));
  const bw = w * f, bh = h * f;
  const c = document.createElement('canvas'); c.width = bw; c.height = bh;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, bw, bh);   // transparent → white
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, bw, bh);
  const data = ctx.getImageData(0, 0, bw, bh).data;
  const px = new Float32Array(w * h * 3), inv = 1 / (f * f * 255);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0;
    for (let dy = 0; dy < f; dy++) { let i = ((y * f + dy) * bw + x * f) * 4; for (let dx = 0; dx < f; dx++, i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; } }
    const o = (y * w + x) * 3; px[o] = r * inv; px[o + 1] = g * inv; px[o + 2] = b * inv;
  }
  return { px, w, h };
}

/** Vibrance (saturation), contrast, highlights and shadows in Lab space; hue is preserved. */
function adjustColors(px, sat, contrast, highlights, shadows) {
  if (Math.abs(sat - 1) < 1e-3 && Math.abs(contrast - 1) < 1e-3 && Math.abs(highlights) < 1e-3 && Math.abs(shadows) < 1e-3) return;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cache = new Map();
  for (let i = 0; i < px.length; i += 3) {
    const k = keyOf([px[i], px[i + 1], px[i + 2]]);
    let v = cache.get(k);
    if (!v) {
      let [L, a, b] = rgbToLab(px[i], px[i + 1], px[i + 2]);
      L = 50 + (L - 50) * contrast;
      const t = Math.min(1, Math.max(0, L / 100));
      L += shadows * (1 - ss(0, 0.55, t)) * 30 + highlights * ss(0.45, 1, t) * 30;
      v = labToRgb(Math.min(100, Math.max(0, L)), a * sat, b * sat);
      cache.set(k, v);
    }
    px[i] = v[0]; px[i + 1] = v[1]; px[i + 2] = v[2];
  }
}

