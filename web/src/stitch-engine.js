// ===================================================================
// CraftDora engine – image → cross-stitch pattern
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
// ===================================================================

// ---- Symbols (clearly distinguishable; ︎ forces text, not emoji)
const SYMBOLS = ['●','■','▲','◆','★','✚','✖︎','♥︎','♠︎','♣︎','♦︎','○','□','△','◇','☆','▼','◀︎','▶︎','✿',
  '♪','✦','❖','⊕','⊗','⊞','◐','◑','A','B','C','D','E','F','G','H','K','M','N','P','R','S','T','U','V','X','Y','Z'];
const symbol = i => i < SYMBOLS.length ? SYMBOLS[i] : String(i + 1);

// ---- DMC threads (filled in from DMC_RAW)
let DMC = [];
function initDMC(raw) {
  DMC = raw.map(([code, name, r, g, b]) => { const rgb = [r / 255, g / 255, b / 255]; return { code, name, rgb, lab: rgbToLab(...rgb) }; });
}
function nearestDMC(lab, among) {
  let best = 0, bd = Infinity;
  const list = among || DMC.map((_, i) => i);
  for (const i of list) { const d = deltaE2000(lab, DMC[i].lab); if (d < bd) { bd = d; best = i; } }
  return best;
}

/** Colour reduction with weighted k-means in Lab space. Input: array of [r,g,b]. */
function quantize(colors, k) {
  const map = new Map(), uniq = [], weight = [], idx = new Int32Array(colors.length);
  colors.forEach((c, i) => {
    const key = keyOf(c); let j = map.get(key);
    if (j === undefined) { j = uniq.length; map.set(key, j); uniq.push(c); weight.push(1); } else weight[j]++;
    idx[i] = j;
  });
  const lab = uniq.map(c => rgbToLab(...c)), n = lab.length;
  k = Math.max(1, Math.min(k, n));
  const rand = rng(42);
  let first = 0; for (let i = 1; i < n; i++) if (weight[i] > weight[first]) first = i;
  const centers = [lab[first].slice()];
  const dist = lab.map(l => d2(l, lab[first]));
  while (centers.length < k) {
    let total = 0; for (let i = 0; i < n; i++) total += dist[i] * weight[i];
    if (total <= 0) break;
    let r = rand() * total, pick = n - 1;
    for (let i = 0; i < n; i++) { r -= dist[i] * weight[i]; if (r <= 0) { pick = i; break; } }
    centers.push(lab[pick].slice());
    for (let i = 0; i < n; i++) dist[i] = Math.min(dist[i], d2(lab[i], lab[pick]));
  }
  const assign = new Int32Array(n).fill(-1);
  for (let it = 0; it < 25; it++) {
    let changed = false;
    for (let i = 0; i < n; i++) {
      let best = 0, bd = Infinity;
      for (let j = 0; j < centers.length; j++) { const d = d2(lab[i], centers[j]); if (d < bd) { bd = d; best = j; } }
      if (assign[i] !== best) { assign[i] = best; changed = true; }
    }
    if (!changed) break;
    const sums = centers.map(() => [0, 0, 0]), ws = new Float64Array(centers.length);
    for (let i = 0; i < n; i++) { const s = sums[assign[i]], w = weight[i]; s[0] += lab[i][0] * w; s[1] += lab[i][1] * w; s[2] += lab[i][2] * w; ws[assign[i]] += w; }
    centers.forEach((c, j) => { if (ws[j] > 0) { c[0] = sums[j][0] / ws[j]; c[1] = sums[j][1] / ws[j]; c[2] = sums[j][2] / ws[j]; } });
  }
  // For display: the cluster's real average colour in sRGB
  const rs = centers.map(() => [0, 0, 0]), cnt = new Float64Array(centers.length);
  for (let i = 0; i < n; i++) { const s = rs[assign[i]], w = weight[i]; s[0] += uniq[i][0] * w; s[1] += uniq[i][1] * w; s[2] += uniq[i][2] * w; cnt[assign[i]] += w; }
  const remap = new Int32Array(centers.length), palette = [];
  centers.forEach((_, j) => { if (cnt[j] > 0) { remap[j] = palette.length; palette.push(rs[j].map(v => v / cnt[j])); } });
  return { labels: Array.from(idx, j => remap[assign[j]]), palette };
}

/** Merges lone stitches (no same-coloured neighbour) into their surroundings. -1 = empty cell. */
function removeConfetti(labels, w, h, k) {
  const src = labels.slice(), counts = new Int32Array(k);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const me = src[y * w + x]; if (me < 0) continue;
    let same = false; counts.fill(0);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const l = src[ny * w + nx]; if (l < 0) continue;
      if (l === me) same = true; counts[l]++;
    }
    if (!same) { let best = -1, bc = 0; for (let j = 0; j < k; j++) if (counts[j] > bc) { bc = counts[j]; best = j; } if (best >= 0) labels[y * w + x] = best; }
  }
}

/** The whole pipeline. o = {width, colors, cleanup, dmc, shape, crop, vivid, contrast, highlights, shadows} */
function makePattern(img, o) {
  const s = sampleImage(img, o.width, o.shape === 'original' ? 0 : o.width, o.crop);
  adjustColors(s.px, o.vivid, o.contrast, o.highlights, o.shadows);
  const { w, h, px } = s, r = w / 2;
  const included = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (o.shape === 'circle') { const dx = x + 0.5 - r, dy = y + 0.5 - h / 2; if (dx * dx + dy * dy > r * r) continue; }
    included.push(y * w + x);
  }
  const col = i => [px[i * 3], px[i * 3 + 1], px[i * 3 + 2]];
  const q = quantize(included.map(col), o.colors);
  let labels = new Int32Array(w * h).fill(-1);
  included.forEach((i, n) => labels[i] = q.labels[n]);
  let palette = q.palette, threads = null;
  if (o.dmc) {
    const chosen = [];
    for (const c of q.palette) { const d = nearestDMC(rgbToLab(...c)); if (!chosen.includes(d)) chosen.push(d); }
    const cache = new Map();
    for (const i of included) {
      const c = col(i), k = keyOf(c); let v = cache.get(k);
      if (v === undefined) { v = chosen.indexOf(nearestDMC(rgbToLab(...c), chosen)); cache.set(k, v); }
      labels[i] = v;
    }
    palette = chosen.map(d => DMC[d].rgb); threads = chosen.map(d => DMC[d]);
  }
  if (o.cleanup && palette.length > 1) removeConfetti(labels, w, h, palette.length);
  const counts = new Array(palette.length).fill(0);
  for (const l of labels) if (l >= 0) counts[l]++;
  // Sorted by frequency: the most common colour gets the simplest symbol
  const order = palette.map((_, i) => i).filter(i => counts[i] > 0).sort((a, b) => counts[b] - counts[a]);
  const remap = new Int32Array(palette.length); order.forEach((old, nw) => remap[old] = nw);
  labels = labels.map(l => l < 0 ? -1 : remap[l]);
  return { w, h, labels, palette: order.map(i => palette[i]), counts: order.map(i => counts[i]),
           threads: threads && order.map(i => threads[i]), shape: o.shape,
           get stitches() { return this.counts.reduce((a, b) => a + b, 0); } };
}

/** Stable identifier of a pattern (FNV-1a) – saved progress is tied to it. */
function stableKey(p) {
  let h = 0x811c9dc5;
  const mix = v => { h ^= v & 0xffff; h = Math.imul(h, 16777619); h ^= v >>> 16; h = Math.imul(h, 16777619); };
  mix(p.w); mix(p.h); mix(p.shape === 'circle' ? 2 : p.shape === 'square' ? 1 : 0);
  for (const l of p.labels) mix(l + 1);
  for (const c of p.palette) mix(keyOf(c));
  return (h >>> 0).toString(16) + '-' + p.w + 'x' + p.h;
}

