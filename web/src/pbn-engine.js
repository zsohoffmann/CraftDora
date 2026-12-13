// ===================================================================
// CraftDora engine – image → paint by numbers
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3.
//
// Pipeline: sample on a pixel grid → adjust colours → edge-preserving smoothing (bilateral, Lab)
// → k-means in Lab → optional matching to the user's paint stash (CIEDE2000) → majority filter
// → connected regions → merge regions that are too small or too thin to paint → number position
// at each region's most interior point (distance transform).
// ===================================================================

/** Canvas size presets in cm (width × height in portrait orientation). */
const PBN_PRESETS = {
  original: null, '30x30': [30, 30], '30x40': [30, 40], '40x50': [40, 50], '50x70': [50, 70], a4: [21, 29.7], a3: [29.7, 42],
};
/** Physical size and aspect ratio for a preset + orientation; 'original' follows the image. */
function pbnSize(preset, orient, imgW, imgH) {
  const p = PBN_PRESETS[preset];
  if (!p) return { aspect: null, wcm: 0, hcm: 0 };
  const [a, b] = orient === 'landscape' ? [Math.max(...p), Math.min(...p)] : [Math.min(...p), Math.max(...p)];
  return { aspect: a / b, wcm: a, hcm: b };
}

/** Grid size (long side, pixels) and region limits for a detail level 1…10. */
function pbnDetail(detail) {
  const d = Math.min(10, Math.max(1, detail)), t = (d - 1) / 9;
  return {
    long: Math.round(450 + t * 450),
    smooth: d >= 8 ? 1 : d >= 4 ? 2 : 3,
    modePasses: d <= 3 ? 3 : d <= 7 ? 2 : 1,
    areaFrac: 1 / (600 * Math.pow(20, t)),     // smallest region as a fraction of the picture
    minR: 4.2 - t * 2,                         // smallest “inner radius” (grid px) that still fits a number
  };
}

/** Bilateral filter on Lab planes: smooths texture but keeps edges. */
function bilateralLab(L, A, B, w, h, r, sigmaC) {
  const n = w * h, oL = new Float32Array(n), oA = new Float32Array(n), oB = new Float32Array(n);
  const sw = [], inv2c = 1 / (2 * sigmaC * sigmaC), sigmaS = Math.max(1, r * 0.8);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) sw.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigmaS * sigmaS))]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l0 = L[i], a0 = A[i], b0 = B[i];
    let sl = 0, sa = 0, sb = 0, ws = 0;
    for (const [dx, dy, s] of sw) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const j = yy * w + xx, dl = L[j] - l0, da = A[j] - a0, db = B[j] - b0;
      const wt = s * Math.exp(-(dl * dl + da * da + db * db) * inv2c);
      sl += L[j] * wt; sa += A[j] * wt; sb += B[j] * wt; ws += wt;
    }
    oL[i] = sl / ws; oA[i] = sa / ws; oB[i] = sb / ws;
  }
  return [oL, oA, oB];
}

/** k-means++ in Lab, trained on a sample, then every pixel is assigned. Returns {labels, centers}. */
function kmeansLab(L, A, B, k, seed = 7) {
  const n = L.length, rand = rng(seed), m = Math.min(n, 30000), sample = new Int32Array(m);
  for (let i = 0; i < m; i++) sample[i] = m === n ? i : Math.floor(rand() * n);
  const pt = i => [L[i], A[i], B[i]];
  const centers = [pt(sample[Math.floor(rand() * m)])];
  const dist = new Float64Array(m).map((_, s) => d2(pt(sample[s]), centers[0]));
  while (centers.length < k) {
    let total = 0; for (let s = 0; s < m; s++) total += dist[s];
    if (total <= 0) break;
    let r = rand() * total, pick = m - 1;
    for (let s = 0; s < m; s++) { r -= dist[s]; if (r <= 0) { pick = s; break; } }
    const c = pt(sample[pick]); centers.push(c);
    for (let s = 0; s < m; s++) dist[s] = Math.min(dist[s], d2(pt(sample[s]), c));
  }
  const nearest = (l, a, b) => {
    let best = 0, bd = Infinity;
    for (let j = 0; j < centers.length; j++) { const c = centers[j], x = l - c[0], y = a - c[1], z = b - c[2], d = x * x + y * y + z * z; if (d < bd) { bd = d; best = j; } }
    return best;
  };
  const as = new Int32Array(m);
  for (let it = 0; it < 18; it++) {
    let moved = 0;
    for (let s = 0; s < m; s++) { const i = sample[s], j = nearest(L[i], A[i], B[i]); if (j !== as[s] || it === 0) { moved++; as[s] = j; } }
    const sum = centers.map(() => [0, 0, 0, 0]);
    for (let s = 0; s < m; s++) { const i = sample[s], q = sum[as[s]]; q[0] += L[i]; q[1] += A[i]; q[2] += B[i]; q[3]++; }
    sum.forEach((q, j) => { if (q[3]) centers[j] = [q[0] / q[3], q[1] / q[3], q[2] / q[3]]; });
    if (it > 0 && moved < m * 0.001) break;
  }
  const labels = new Int32Array(n);
  for (let i = 0; i < n; i++) labels[i] = nearest(L[i], A[i], B[i]);
  return { labels, centers };
}

/** 3×3 majority filter on colour labels – rounds off jagged edges and specks. */
function modeFilter(col, w, h, k) {
  const out = col.slice(), cnt = new Int32Array(k);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const me = col[y * w + x]; let best = me, bc = 0;
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue;
      for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue; cnt[col[yy * w + xx]]++; } }
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue;
      for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue;
        const l = col[yy * w + xx]; if (cnt[l] > bc || (cnt[l] === bc && l === me)) { bc = cnt[l]; best = l; } cnt[l] = 0; } }
    if (bc >= 5) out[y * w + x] = best;
  }
  return out;
}

/** 4-connected regions of equal colour. */
function pbnComponents(col, w, h) {
  const n = w * h, comp = new Int32Array(n).fill(-1), queue = new Int32Array(n), size = [], color = [];
  let id = 0;
  for (let s = 0; s < n; s++) {
    if (comp[s] >= 0) continue;
    const c = col[s]; let head = 0, tail = 0; queue[tail++] = s; comp[s] = id;
    while (head < tail) {
      const i = queue[head++], x = i % w;
      if (x > 0 && comp[i - 1] < 0 && col[i - 1] === c) { comp[i - 1] = id; queue[tail++] = i - 1; }
      if (x < w - 1 && comp[i + 1] < 0 && col[i + 1] === c) { comp[i + 1] = id; queue[tail++] = i + 1; }
      if (i >= w && comp[i - w] < 0 && col[i - w] === c) { comp[i - w] = id; queue[tail++] = i - w; }
      if (i + w < n && comp[i + w] < 0 && col[i + w] === c) { comp[i + w] = id; queue[tail++] = i + w; }
    }
    size.push(tail); color.push(c); id++;
  }
  return { comp, n: id, size: Int32Array.from(size), color: Int32Array.from(color) };
}

/** Chamfer distance to the nearest region border (or picture edge); per region: maximum and where it is. */
function pbnInterior(comp, w, h, nReg) {
  const n = w * h, D = new Float32Array(n), BIG = 1e9, SQ = Math.SQRT2;
  for (let i = 0; i < n; i++) {
    const x = i % w, c = comp[i];
    const edge = x === 0 || x === w - 1 || i < w || i >= n - w;
    D[i] = edge || comp[i - 1] !== c || comp[i + 1] !== c || comp[i - w] !== c || comp[i + w] !== c ? 1 : BIG;
  }
  for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; let d = D[i];
    if (d <= 1) continue;
    d = Math.min(d, D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + SQ, D[i - w + 1] + SQ); D[i] = d;
  }
  for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) {
    const i = y * w + x; let d = D[i];
    if (d <= 1) continue;
    d = Math.min(d, D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + SQ, D[i + w - 1] + SQ); D[i] = d;
  }
  const maxD = new Float32Array(nReg), at = new Int32Array(nReg).fill(-1);
  for (let i = 0; i < n; i++) { const c = comp[i]; if (D[i] > maxD[c]) { maxD[c] = D[i]; at[c] = i; } }
  return { maxD, at };
}

/** The whole pipeline. o = {crop, colors, detail, vivid, contrast, highlights, shadows, paints: [{rgb, lab, …}] | null} */
function makePaintByNumbers(img, o) {
  const P = pbnDetail(o.detail);
  const cw = o.crop ? o.crop.w : img.width, ch = o.crop ? o.crop.h : img.height;
  const w = Math.max(8, Math.round(cw >= ch ? P.long : P.long * cw / ch));
  const h = Math.max(8, Math.round(cw >= ch ? P.long * ch / cw : P.long));
  const s = sampleImage(img, w, h, o.crop);
  adjustColors(s.px, o.vivid, o.contrast, o.highlights, o.shadows);
  const n = w * h;
  let L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { const lab = rgbToLab(s.px[i * 3], s.px[i * 3 + 1], s.px[i * 3 + 2]); L[i] = lab[0]; A[i] = lab[1]; B[i] = lab[2]; }
  for (let pass = 0; pass < (P.smooth >= 3 ? 2 : 1); pass++) [L, A, B] = bilateralLab(L, A, B, w, h, P.smooth, 9);

  const km = kmeansLab(L, A, B, Math.max(2, Math.round(o.colors)));
  let col = km.labels, palette, paints = null;
  if (o.paints && o.paints.length) {
    const chosen = [], map = km.centers.map(c => {
      let best = 0, bd = Infinity;
      o.paints.forEach((p, i) => { const d = deltaE2000(c, p.lab); if (d < bd) { bd = d; best = i; } });
      let j = chosen.indexOf(best); if (j < 0) { j = chosen.length; chosen.push(best); }
      return j;
    });
    col = col.map(l => map[l]);
    palette = chosen.map(i => o.paints[i].rgb); paints = chosen.map(i => o.paints[i]);
  } else palette = km.centers.map(c => labToRgb(...c));
  const k = palette.length, palLab = palette.map(c => rgbToLab(...c));

  for (let i = 0; i < P.modePasses; i++) col = modeFilter(col, w, h, k);

  // merge regions that are too small or too thin, a few rounds
  const minArea = Math.max(6, Math.round(n * P.areaFrac));
  let R, I;
  for (let round = 0; round < 14; round++) {
    R = pbnComponents(col, w, h); I = pbnInterior(R.comp, w, h, R.n);
    const small = new Uint8Array(R.n); let any = false;
    for (let c = 0; c < R.n; c++) if (R.size[c] < minArea || I.maxD[c] < P.minR) { small[c] = 1; any = true; }
    if (!any || round === 13) break;
    const votes = new Map();
    const vote = (c, l, wt) => { const key = c * 64 + l; votes.set(key, (votes.get(key) || 0) + wt); };
    for (let i = 0; i < n; i++) {
      const c = R.comp[i]; if (!small[c]) continue;
      const x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i + w < n ? i + w : -1]) {
        if (j < 0) continue; const cj = R.comp[j]; if (cj === c) continue;
        vote(c, col[j], small[cj] ? 0.4 : 1);
      }
    }
    const best = new Int32Array(R.n).fill(-1), bestV = new Float64Array(R.n);
    for (const [key, v] of votes) {
      const c = Math.floor(key / 64), l = key % 64, own = palLab[R.color[c]];
      const score = v - d2(own, palLab[l]) * 1e-6;   // tie-break: the closer colour
      if (best[c] < 0 || score > bestV[c]) { best[c] = l; bestV[c] = score; }
    }
    let changedAny = false;
    for (let i = 0; i < n; i++) { const b = best[R.comp[i]]; if (b >= 0 && b !== col[i]) { col[i] = b; changedAny = true; } }
    if (!changedAny) break;
  }

  // colours by painted area (largest first get the smallest numbers); drop unused colours
  const area = new Array(k).fill(0); for (let i = 0; i < n; i++) area[col[i]]++;
  const order = palette.map((_, i) => i).filter(i => area[i] > 0).sort((a, b) => area[b] - area[a]);
  const remap = new Int32Array(k); order.forEach((old, nw) => remap[old] = nw);
  const regColor = R.color.map(c => remap[c]);
  const lx = new Float32Array(R.n), ly = new Float32Array(R.n);
  for (let c = 0; c < R.n; c++) { const i = I.at[c] >= 0 ? I.at[c] : 0; lx[c] = i % w + 0.5; ly[c] = Math.floor(i / w) + 0.5; }
  const regionsPerColor = new Array(order.length).fill(0); for (const c of regColor) regionsPerColor[c]++;
  return {
    craft: 'pbn', w, h, comp: R.comp, nRegions: R.n, regColor, regSize: R.size, lx, ly, radius: I.maxD,
    palette: order.map(i => palette[i]), paints: paints && order.map(i => paints[i]),
    area: order.map(i => area[i]), regionsPerColor,
  };
}

/** Stable identifier of a paint-by-numbers result (FNV-1a) – saved progress is tied to it. */
function pbnKey(R) {
  let h = 0x811c9dc5;
  const mix = v => { h ^= v & 0xffff; h = Math.imul(h, 16777619); h ^= v >>> 16; h = Math.imul(h, 16777619); };
  mix(R.w); mix(R.h); mix(R.nRegions);
  for (let i = 0; i < R.comp.length; i += 3) mix(R.regColor[R.comp[i]] + 1);
  for (const c of R.palette) mix(keyOf(c));
  return (h >>> 0).toString(16) + '-' + R.w + 'x' + R.h;
}
