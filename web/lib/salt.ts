// Pinch: measure salt on dark pavement from a photo.
// Pure functions on raw pixels, so the same code runs in the browser, in the
// calibration tool and in tests. No DOM, no network, no dependencies.

export type Rgba = { data: ArrayLike<number>; width: number; height: number };
export type Region = { x: number; y: number; w: number; h: number };

export type MeasureOptions = {
  /** Minimum brightness step above the local background to count as salt (0 to 255). */
  sensitivity?: number;
  /** Salt is white or grey. Pixels more colourful than this are ignored (paint, leaves). */
  maxChroma?: number;
  /** Bright specks smaller than this many pixels are treated as noise. */
  minBlobPx?: number;
  /** Cells per side for the spread map. */
  grid?: number;
};

export type Warning = 'too_light' | 'bright_patch' | 'clumped' | 'patchy' | 'grains_too_small';

export type Measure = {
  /** Share of the region covered by salt, with bright patches left out (0 to 1). */
  coverage: number;
  /** Coverage corrected for grains hiding each other: -ln(1 - coverage). */
  areaLoad: number;
  /** Sum over grains of (grain area / region area)^1.5: a stand-in for grain volume. */
  volumeLoad: number;
  grains: number;
  medianGrainPx: number;
  /** Share of the salt area sitting in blobs far bigger than a typical grain. */
  clumpShare: number;
  /** Share of the region ignored as one large bright patch (a reflection or a pile). */
  brightPatchShare: number;
  /** Coverage per cell, row by row, for drawing where the salt is heavy. */
  grid: number[];
  gridSize: number;
  /** Typical background brightness of the region (0 to 255). */
  background: number;
  thresholdUsed: number;
  warnings: Warning[];
  /** Per pixel of the region: 0 nothing, 1 salt, 2 ignored bright patch. */
  mask: Uint8Array;
  width: number;
  height: number;
};

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

function percentileOfHist(hist: Uint32Array, total: number, p: number): number {
  const target = total * p;
  let acc = 0;
  for (let v = 0; v < hist.length; v++) {
    acc += hist[v];
    if (acc >= target) return v;
  }
  return hist.length - 1;
}

export function measureSalt(img: Rgba, region?: Region, opts: MeasureOptions = {}): Measure {
  const sensitivity = opts.sensitivity ?? 40;
  const maxChroma = opts.maxChroma ?? 70;
  const minBlobPx = opts.minBlobPx ?? 3;
  const gridSize = opts.grid ?? 6;

  const rx = clamp(Math.round(region?.x ?? 0), 0, img.width - 1);
  const ry = clamp(Math.round(region?.y ?? 0), 0, img.height - 1);
  const w = clamp(Math.round(region?.w ?? img.width), 1, img.width - rx);
  const h = clamp(Math.round(region?.h ?? img.height), 1, img.height - ry);
  const n = w * h;
  const d = img.data;

  // 1. Brightness and colourfulness of every pixel in the region.
  const lum = new Uint8Array(n);
  const chroma = new Uint8Array(n);
  const all = new Uint32Array(256);
  for (let y = 0; y < h; y++) {
    let s = ((ry + y) * img.width + rx) * 4;
    let i = y * w;
    for (let x = 0; x < w; x++, s += 4, i++) {
      const r = d[s], g = d[s + 1], b = d[s + 2];
      const l = ((r * 299 + g * 587 + b * 114) / 1000) | 0;
      lum[i] = l;
      all[l]++;
      const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
      const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
      chroma[i] = mx - mn;
    }
  }
  const background = percentileOfHist(all, n, 0.5);
  const bgCeiling = percentileOfHist(all, n, 0.35) + 30;

  // 2. Local background: the 35th percentile of each block, so salt and reflections
  //    inside a block do not drag its background up. Blocks are blended so there are no seams.
  const B = Math.max(16, Math.round(Math.min(w, h) / 10));
  const bw = Math.ceil(w / B), bh = Math.ceil(h / B);
  const blockBg = new Float32Array(bw * bh);
  const hist = new Uint32Array(256);
  for (let by = 0; by < bh; by++) {
    for (let bx = 0; bx < bw; bx++) {
      const x0 = bx * B, y0 = by * B, x1 = Math.min(w, x0 + B), y1 = Math.min(h, y0 + B);
      hist.fill(0);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) hist[lum[y * w + x]]++;
      // A block that is mostly reflection would otherwise be read as bright pavement,
      // so no block may sit far above the pavement level of the whole region.
      blockBg[by * bw + bx] = Math.min(percentileOfHist(hist, (x1 - x0) * (y1 - y0), 0.35), bgCeiling);
    }
  }
  const bg = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    const fy = clamp((y + 0.5) / B - 0.5, 0, bh - 1);
    const y0 = Math.floor(fy), y1 = Math.min(bh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = clamp((x + 0.5) / B - 0.5, 0, bw - 1);
      const x0 = Math.floor(fx), x1 = Math.min(bw - 1, x0 + 1), tx = fx - x0;
      const top = blockBg[y0 * bw + x0] * (1 - tx) + blockBg[y0 * bw + x1] * tx;
      const bot = blockBg[y1 * bw + x0] * (1 - tx) + blockBg[y1 * bw + x1] * tx;
      bg[y * w + x] = top * (1 - ty) + bot * ty;
    }
  }

  // 3. Camera noise level, from pixels that are clearly background. The threshold
  //    never drops below six times the noise, so a grainy photo is not read as salt.
  const dev = new Uint32Array(64);
  let devN = 0;
  for (let i = 0; i < n; i++) {
    const r = lum[i] - bg[i];
    if (r < 15) { dev[Math.min(63, Math.abs(r) | 0)]++; devN++; }
  }
  const sigma = 1.4826 * percentileOfHist(dev, devN, 0.5);
  const threshold = clamp(Math.max(sensitivity, 6 * sigma), sensitivity, 120);

  // 4. Candidate salt pixels: clearly brighter than the pavement around them, and not coloured.
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (lum[i] - bg[i] > threshold && chroma[i] <= maxChroma) mask[i] = 1;
  }

  // 5. Group touching pixels into blobs (grains, clumps, reflections).
  const label = new Int32Array(n);
  const areas: number[] = [0];
  const stack = new Int32Array(n);
  for (let start = 0; start < n; start++) {
    if (!mask[start] || label[start]) continue;
    const id = areas.length;
    let top = 0, area = 0;
    stack[top++] = start;
    label[start] = id;
    while (top > 0) {
      const p = stack[--top];
      area++;
      const px = p % w;
      if (px > 0 && mask[p - 1] && !label[p - 1]) { label[p - 1] = id; stack[top++] = p - 1; }
      if (px < w - 1 && mask[p + 1] && !label[p + 1]) { label[p + 1] = id; stack[top++] = p + 1; }
      if (p >= w && mask[p - w] && !label[p - w]) { label[p - w] = id; stack[top++] = p - w; }
      if (p < n - w && mask[p + w] && !label[p + w]) { label[p + w] = id; stack[top++] = p + w; }
    }
    areas.push(area);
  }

  // 6. Sort blobs: noise specks are dropped, one huge bright patch (more than 1% of the
  //    region) is a reflection or a pile and is left out, the rest is salt.
  const patchLimit = 0.01 * n;
  const grainAreas: number[] = [];
  for (let id = 1; id < areas.length; id++) {
    if (areas[id] >= minBlobPx && areas[id] <= patchLimit) grainAreas.push(areas[id]);
  }
  grainAreas.sort((a, b) => a - b);
  const medianGrainPx = grainAreas.length ? grainAreas[grainAreas.length >> 1] : 0;
  const clumpLimit = Math.max(6 * medianGrainPx, minBlobPx * 4);

  let saltPx = 0, patchPx = 0, clumpPx = 0, volumeLoad = 0;
  const kind = new Uint8Array(areas.length); // 0 dropped, 1 salt, 2 bright patch
  for (let id = 1; id < areas.length; id++) {
    const a = areas[id];
    if (a < minBlobPx) continue;
    if (a > patchLimit) { kind[id] = 2; patchPx += a; continue; }
    kind[id] = 1;
    saltPx += a;
    if (a > clumpLimit) clumpPx += a;
  }
  const usable = Math.max(1, n - patchPx);
  for (let id = 1; id < areas.length; id++) {
    if (kind[id] === 1) volumeLoad += Math.pow(areas[id] / usable, 1.5);
  }
  const cells = new Float64Array(gridSize * gridSize);
  const cellN = new Float64Array(gridSize * gridSize);
  for (let y = 0; y < h; y++) {
    const cy = Math.min(gridSize - 1, ((y * gridSize) / h) | 0);
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const k = label[i] ? kind[label[i]] : 0;
      mask[i] = k;
      const c = cy * gridSize + Math.min(gridSize - 1, ((x * gridSize) / w) | 0);
      if (k !== 2) cellN[c]++;
      if (k === 1) cells[c]++;
    }
  }
  const grid = Array.from(cells, (v, i) => (cellN[i] > 0 ? v / cellN[i] : 0));

  const coverage = saltPx / usable;
  const areaLoad = -Math.log(1 - Math.min(coverage, 0.95));
  const grains = grainAreas.length;
  const clumpShare = saltPx > 0 ? clumpPx / saltPx : 0;
  const brightPatchShare = patchPx / n;

  // 7. Is the salt spread evenly? Compare cell-to-cell variation with what random scatter gives.
  let patchy = false;
  if (grains >= 30) {
    const mean = grid.reduce((a, b) => a + b, 0) / grid.length;
    const sd = Math.sqrt(grid.reduce((a, b) => a + (b - mean) * (b - mean), 0) / grid.length);
    const cv = mean > 0 ? sd / mean : 0;
    const expected = 1.3 * Math.sqrt(grid.length / grains);
    patchy = cv > Math.max(0.6, 2.5 * expected);
  }

  const warnings: Warning[] = [];
  if (background > 140) warnings.push('too_light');
  if (brightPatchShare > 0.01) warnings.push('bright_patch');
  if (clumpShare > 0.35 && grains >= 10) warnings.push('clumped');
  if (patchy) warnings.push('patchy');
  if (grains >= 10 && medianGrainPx < 6) warnings.push('grains_too_small');

  return {
    coverage, areaLoad, volumeLoad, grains, medianGrainPx, clumpShare, brightPatchShare,
    grid, gridSize, background, thresholdUsed: threshold, warnings, mask, width: w, height: h,
  };
}

// ---------- Calibration: turn a measurement into grams per square metre ----------

export type CalibrationModel = 'area' | 'volume';

export type Calibration = {
  model: CalibrationModel;
  /** area model: g/m2 per unit of areaLoad. volume model: g/m2 per unit of volumeLoad * sqrt(region m2). */
  k: number;
  /** Typical relative error seen in calibration, for example 0.15 for plus or minus 15%. */
  relError: number;
  samples: number;
  salt: string;
  date: string;
};

export type CalibrationSample = { areaLoad: number; volumeLoad: number; regionM2: number; grams: number };

export function feature(m: { areaLoad: number; volumeLoad: number }, regionM2: number, model: CalibrationModel): number {
  return model === 'area' ? m.areaLoad : m.volumeLoad * Math.sqrt(regionM2);
}

function fitThroughOrigin(xs: number[], ys: number[]): number {
  let sxy = 0, sxx = 0;
  for (let i = 0; i < xs.length; i++) { sxy += xs[i] * ys[i]; sxx += xs[i] * xs[i]; }
  return sxx > 0 ? sxy / sxx : 0;
}

/** Fits one model. The error is leave-one-out when there are three or more samples. */
export function fitCalibration(samples: CalibrationSample[], model: CalibrationModel): { k: number; relError: number; errors: number[] } {
  const xs = samples.map((s) => feature(s, s.regionM2, model));
  const ys = samples.map((s) => s.grams / s.regionM2);
  const k = fitThroughOrigin(xs, ys);
  const errors = samples.map((_, i) => {
    const useLoo = samples.length >= 3;
    const ki = useLoo ? fitThroughOrigin(xs.filter((__, j) => j !== i), ys.filter((__, j) => j !== i)) : k;
    return ys[i] > 0 ? (ki * xs[i] - ys[i]) / ys[i] : 0;
  });
  const rms = Math.sqrt(errors.reduce((a, e) => a + e * e, 0) / Math.max(1, errors.length));
  return { k, relError: rms, errors };
}

/** Fits both models and returns the one with the smaller leave-one-out error. */
export function bestCalibration(samples: CalibrationSample[], salt: string, date: string): Calibration {
  const a = fitCalibration(samples, 'area');
  const v = fitCalibration(samples, 'volume');
  const pick = v.relError < a.relError ? { model: 'volume' as const, ...v } : { model: 'area' as const, ...a };
  return { model: pick.model, k: pick.k, relError: Math.max(0.1, pick.relError), samples: samples.length, salt, date };
}

export type Estimate = { gramsPerM2: number; low: number; high: number; gramsInRegion: number };

export function estimate(m: { areaLoad: number; volumeLoad: number }, regionM2: number, cal: Calibration): Estimate {
  const g = cal.k * feature(m, regionM2, cal.model);
  return { gramsPerM2: g, low: g * (1 - cal.relError), high: g * (1 + cal.relError), gramsInRegion: g * regionM2 };
}

// ---------- Verdict: thresholds live here, never in the AI ----------

/** Suggested rate for a moderate winter event (LSRCA, Friction and Parking Lots, 2020). We use it as a ceiling. */
export const STORM_RATE = 58;
/** Typical real-world parking-lot rate in the same bulletin. */
export const TYPICAL_RATE = 90;

export type Verdict = 'no_salt' | 'within_rate' | 'too_much' | 'far_too_much';

export function verdictFor(gramsPerM2: number, m: { grains: number; coverage: number }, minCoverage = 0.0005): Verdict {
  if (m.grains < 5 || m.coverage < minCoverage) return 'no_salt';
  if (gramsPerM2 <= STORM_RATE) return 'within_rate';
  if (gramsPerM2 <= TYPICAL_RATE) return 'too_much';
  return 'far_too_much';
}

/** Share of the salt that sits above the storm rate, as a whole percent. */
export function reductionPct(gramsPerM2: number): number {
  if (!(gramsPerM2 > STORM_RATE)) return 0;
  return Math.round(((gramsPerM2 - STORM_RATE) / gramsPerM2) * 100);
}

/** True when the estimate's range crosses a threshold, so the verdict is a close call. */
export function isBorderline(e: Estimate): boolean {
  return [STORM_RATE, TYPICAL_RATE].some((t) => e.low <= t && e.high > t);
}
