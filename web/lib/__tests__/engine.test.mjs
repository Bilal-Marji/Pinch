import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { measureSalt, bestCalibration, fitCalibration, estimate, flattenQuad, flattenedSize, quadIsUsable } from '../salt.ts';
import { verdictFor, reductionPctFor, isBorderline } from '../verdict.ts';
import { createDrainLookup } from '../drainLookup.ts';
                                                              

const W = 1600, H = 1200, TRAY_M2 = 0.12;
function rng(seed        ) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

                                           
function scene(o                                                                                                                                  )        {
  const r = rng(o.seed), data = new Uint8ClampedArray(W * H * 4);
  const base = o.base ?? 40, noise = o.noise ?? 6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = base + (35 * x) / W + (r() * 2 - 1) * noise, i = (y * W + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
  }
  const [bx0, by0, bx1, by1] = o.box ?? [40, 40, W - 40, H - 40];
  let volume = 0;
  for (let k = 0; k < o.n; k++) {
    const rad = (o.rMin ?? 4) + r() * ((o.rMax ?? 9) - (o.rMin ?? 4));
    const cx = bx0 + r() * (bx1 - bx0), cy = by0 + r() * (by1 - by0);
    volume += rad * rad * rad;
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
      if (dx * dx + dy * dy > rad * rad) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = (y * W + x) * 4, v = 200 + r() * 45;
      data[i] = data[i + 1] = data[i + 2] = v;
    }
  }
  return { img: { data, width: W, height: H }, volume };
}
function paint(img      , x0        , y0        , x1        , y1        , rgb                          ) {
  const d = img.data                     ;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; }
}
const GRAMS_PER_VOLUME = 12 / 100000; // makes a few hundred grains weigh a few grams
const sample = (s       )                    => { const m = measureSalt(s.img); return { areaLoad: m.areaLoad, volumeLoad: m.volumeLoad, regionM2: TRAY_M2, grams: s.volume * GRAMS_PER_VOLUME }; };

test('empty tray reads as no salt', () => {
  const m = measureSalt(scene({ n: 0, seed: 1 }).img);
  assert.equal(m.grains, 0); assert.equal(m.coverage, 0); assert.equal(verdictFor(0, m.coverage), 'no_salt'); assert.deepEqual(m.warnings, []);
});

test('a grainy, noisy photo of an empty tray is still no salt', () => {
  const m = measureSalt(scene({ n: 0, seed: 2, noise: 25 }).img);
  assert.equal(verdictFor(0, m.coverage), 'no_salt', `coverage ${m.coverage}, grains ${m.grains}, thr ${m.thresholdUsed}`);
});

test('three weighed amounts separate and predict each other within 15%', () => {
  const samples = [scene({ n: 120, seed: 3 }), scene({ n: 240, seed: 4 }), scene({ n: 480, seed: 5 })].map(sample);
  assert.ok(samples[0].areaLoad < samples[1].areaLoad && samples[1].areaLoad < samples[2].areaLoad);
  for (const model of ['area', 'volume']         ) {
    const f = fitCalibration(samples, model);
    for (const e of f.errors) assert.ok(Math.abs(e) < 0.15, `${model} error ${e}`);
  }
});

test('volume model stays accurate when grain size changes, area model does not', () => {
  const cal = [scene({ n: 150, seed: 6 }), scene({ n: 300, seed: 7 }), scene({ n: 600, seed: 8 })].map(sample);
  const area = fitCalibration(cal, 'area'), vol = fitCalibration(cal, 'volume');
  const big = scene({ n: 120, seed: 9, rMin: 9, rMax: 12 }), mBig = measureSalt(big.img);
  const truth = (big.volume * GRAMS_PER_VOLUME) / TRAY_M2;
  const errVol = (vol.k * mBig.volumeLoad * Math.sqrt(TRAY_M2) - truth) / truth;
  const errArea = (area.k * mBig.areaLoad - truth) / truth;
  assert.ok(Math.abs(errVol) < 0.15, `volume error ${errVol}`);
  assert.ok(Math.abs(errArea) > Math.abs(errVol), `area ${errArea} vs volume ${errVol}`);
});

test('a reflection is left out and barely moves the estimate', () => {
  const a = scene({ n: 300, seed: 10 }), b = scene({ n: 300, seed: 10 });
  paint(b.img, 600, 400, 900, 620, [235, 235, 235]);
  const ma = measureSalt(a.img), mb = measureSalt(b.img);
  assert.ok(mb.warnings.includes('bright_patch'));
  assert.ok(mb.brightPatchShare > 0.02);
  assert.ok(Math.abs(mb.areaLoad - ma.areaLoad) / ma.areaLoad < 0.1, `${ma.areaLoad} vs ${mb.areaLoad}`);
});

test('a yellow paint line is not counted as salt', () => {
  const a = scene({ n: 300, seed: 11 }), b = scene({ n: 300, seed: 11 });
  paint(b.img, 0, 500, W, 512, [225, 190, 40]);
  const ma = measureSalt(a.img), mb = measureSalt(b.img);
  assert.ok(Math.abs(mb.coverage - ma.coverage) / ma.coverage < 0.05, `${ma.coverage} vs ${mb.coverage}`);
});

test('a light surface is flagged', () => {
  assert.ok(measureSalt(scene({ n: 300, seed: 12, base: 170 }).img).warnings.includes('too_light'));
});

test('salt dumped in one corner is flagged as patchy', () => {
  const m = measureSalt(scene({ n: 300, seed: 13, box: [60, 60, 500, 420] }).img);
  assert.ok(m.warnings.includes('patchy'), JSON.stringify(m.warnings));
  assert.ok(!measureSalt(scene({ n: 300, seed: 13 }).img).warnings.includes('patchy'));
});

test('salt outside the chosen region is ignored', () => {
  const s = scene({ n: 300, seed: 14, box: [900, 60, 1500, 1100] });
  assert.equal(measureSalt(s.img, { x: 0, y: 0, w: 800, h: 1200 }).grains, 0);
  assert.ok(measureSalt(s.img, { x: 800, y: 0, w: 800, h: 1200 }).grains > 250);
});

test('verdict thresholds and the reduction figure', () => {
  const salt = 0.02;
  assert.equal(verdictFor(58, salt), 'within_rate');
  assert.equal(verdictFor(58.1, salt), 'too_much');
  assert.equal(verdictFor(90, salt), 'too_much');
  assert.equal(verdictFor(90.1, salt), 'far_too_much');
  assert.equal(verdictFor(120, 0.0001), 'no_salt');
  assert.equal(reductionPctFor(74.2), 22); assert.equal(reductionPctFor(58), 0); assert.equal(reductionPctFor(40), 0); assert.equal(reductionPctFor(116), 50);
});

test('calibration picks a model, gives a range, and flags close calls', () => {
  const cal = bestCalibration([scene({ n: 150, seed: 15 }), scene({ n: 300, seed: 16 }), scene({ n: 600, seed: 17 })].map(sample), 'test salt', '2026-12-05');
  assert.ok(cal.k > 0 && cal.relError >= 0.1 && cal.samples === 3);
  const m = measureSalt(scene({ n: 300, seed: 18 }).img), e = estimate(m, TRAY_M2, cal);
  assert.ok(e.low < e.gramsPerM2 && e.gramsPerM2 < e.high);
  assert.ok(Math.abs(e.gramsInRegion - e.gramsPerM2 * TRAY_M2) < 1e-9);
  assert.equal(isBorderline(54, 66), true);
  assert.equal(isBorderline(63, 77), false);
});

test('a full-size photo is measured quickly', () => {
  const s = scene({ n: 600, seed: 19 }); const t = performance.now(); measureSalt(s.img); const ms = performance.now() - t;
  assert.ok(ms < 1500, `${ms} ms`);
  console.log(`measure time ${ms.toFixed(0)} ms`);
});

test('flattening the marked corners keeps only what is inside them', () => {
  const s = scene({ n: 300, seed: 20, box: [900, 60, 1500, 1100] });
  const right = flattenQuad(s.img, [{ x: 800, y: 0 }, { x: 1600, y: 0 }, { x: 1600, y: 1200 }, { x: 800, y: 1200 }], 800, 1200);
  const left = flattenQuad(s.img, [{ x: 0, y: 0 }, { x: 800, y: 0 }, { x: 800, y: 1200 }, { x: 0, y: 1200 }], 800, 1200);
  assert.ok(measureSalt(right).grains > 250);
  assert.equal(measureSalt(left).grains, 0);
});

test('a photo taken at an angle measures close to the straight-on one', () => {
  const s = scene({ n: 400, seed: 21 });
  const straight = measureSalt(s.img).coverage;
  // Squash the scene into a trapezoid, as a camera off to one side would, then flatten it back.
  const quad = [{ x: 300, y: 200 }, { x: 1300, y: 260 }, { x: 1500, y: 1100 }, { x: 100, y: 1000 }];
  const skew = flattenQuad(s.img, [{ x: -260, y: -330 }, { x: 1790, y: -260 }, { x: 1570, y: 1330 }, { x: -90, y: 1500 }], 1600, 1200);
  assert.ok(skew.width === 1600 && quadIsUsable(quad));
  const full = flattenQuad(s.img, [{ x: 0, y: 0 }, { x: 1600, y: 0 }, { x: 1600, y: 1200 }, { x: 0, y: 1200 }], 1600, 1200);
  assert.ok(Math.abs(measureSalt(full).coverage - straight) / straight < 0.03, 'identity flatten changed the reading');
  const tilted = flattenQuad(full, quad, 1000, 840), back = measureSalt(tilted);
  assert.ok(back.grains > 100, 'grains lost after flattening: ' + back.grains);
  assert.ok(Math.abs(back.coverage - straight) / straight < 0.25, 'coverage ' + back.coverage + ' vs ' + straight);
});

test('crossed or collapsed corners are rejected', () => {
  assert.equal(quadIsUsable([{ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 100, y: 0 }, { x: 0, y: 100 }]), false);
  assert.equal(quadIsUsable([{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 6, y: 6 }, { x: 5, y: 6 }]), false);
  assert.equal(quadIsUsable([{ x: 0, y: 0 }, { x: 400, y: 0 }, { x: 400, y: 300 }, { x: 0, y: 300 }]), true);
  assert.equal(quadIsUsable([{ x: 0, y: 300 }, { x: 400, y: 300 }, { x: 400, y: 0 }, { x: 0, y: 0 }]), true);
  assert.throws(() => flattenQuad(scene({ n: 0, seed: 22 }).img, [{ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 100, y: 0 }, { x: 0, y: 100 }], 100, 100));
});

test('drain and watershed lookup on known places', () => {
  const dir = new URL('../data/', import.meta.url);
  const lookup = createDrainLookup(JSON.parse(readFileSync(new URL('drains.json', dir), 'utf8')), JSON.parse(readFileSync(new URL('watersheds.json', dir), 'utf8')));
  const school = lookup(43.4893703, -79.6988424);
  assert.equal(school.creek, 'Sixteen Mile Creek');
  assert.ok(school.drain && school.drain.distanceM < 150);
  assert.equal(lookup(43.3945, -79.713).creek, 'Bronte Creek');
  const toronto = lookup(43.6534, -79.3841);
  assert.equal(toronto.drain, null); assert.equal(toronto.creek, null);
  assert.throws(() => lookup(NaN, 1));
});

test('the straight-on view is never larger than the square appears in the photo', () => {
  const small = flattenedSize([{ x: 100, y: 100 }, { x: 700, y: 100 }, { x: 700, y: 550 }, { x: 100, y: 550 }], 0.75, 1400);
  assert.deepEqual({ w: small.width, h: small.height }, { w: 600, h: 450 });
  const big = flattenedSize([{ x: 0, y: 0 }, { x: 3000, y: 0 }, { x: 3000, y: 2250 }, { x: 0, y: 2250 }], 0.75, 1400);
  assert.deepEqual({ w: big.width, h: big.height }, { w: 1400, h: 1050 });
  const tall = flattenedSize([{ x: 0, y: 0 }, { x: 600, y: 0 }, { x: 600, y: 800 }, { x: 0, y: 800 }], 0.75, 1400);
  assert.deepEqual({ w: tall.width, h: tall.height }, { w: 600, h: 800 });
});

test('a heap of salt is flagged instead of being read as a small amount', () => {
  const s = scene({ n: 40, seed: 23 });
  paint(s.img, 700, 500, 880, 680, [240, 240, 240]);
  const m = measureSalt(s.img);
  assert.ok(m.warnings.includes('bright_patch'));
  assert.ok(m.coverage < 0.01, 'the heap itself is not counted, which is why the app must ask for a retake');
});

test('grains too small to count are flagged', () => {
  const m = measureSalt(scene({ n: 400, seed: 24, rMin: 1.2, rMax: 1.4 }).img);
  assert.ok(m.warnings.includes('grains_too_small'), JSON.stringify({ w: m.warnings, median: m.medianGrainPx, grains: m.grains }));
});

// ---------- Finding the dark sheet ----------
import { detectDarkSheet } from '../detect-reference.ts';

function sheetScene(corners, { bg = 185, sheet = 38, w = 320, h = 240, specks = 60, seed = 1 } = {}) {
  const r = rng(seed), data = new Uint8ClampedArray(w * h * 4);
  const inside = (x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const a = corners[i], b = corners[(i + 1) % 4]; const c = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x); if (c === 0) continue; if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = (inside(x + 0.5, y + 0.5) ? sheet : bg) + (r() * 2 - 1) * 8, i = (y * w + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
  }
  for (let k = 0; k < specks; k++) { const x = (r() * w) | 0, y = (r() * h) | 0, i = (y * w + x) * 4; data[i] = data[i + 1] = data[i + 2] = 235; }
  return { data, width: w, height: h };
}
const worstMiss = (found, truth) => Math.max(...truth.map((t, i) => Math.hypot(found[i].x - t.x, found[i].y - t.y)));

test('finds a dark sheet lying square on a light table', () => {
  const truth = [{ x: 60, y: 40 }, { x: 260, y: 40 }, { x: 260, y: 200 }, { x: 60, y: 200 }];
  const found = detectDarkSheet(sheetScene(truth), 0);
  assert.ok(found, 'nothing found');
  assert.ok(worstMiss(found, truth) < 6, 'corners off by ' + worstMiss(found, truth));
});

test('finds a dark sheet photographed at an angle, corners in the right order', () => {
  const truth = [{ x: 90, y: 50 }, { x: 250, y: 35 }, { x: 290, y: 190 }, { x: 40, y: 215 }];
  const found = detectDarkSheet(sheetScene(truth, { seed: 2 }), 0);
  assert.ok(found, 'nothing found');
  assert.ok(worstMiss(found, truth) < 8, 'corners off by ' + worstMiss(found, truth));
  assert.ok(quadIsUsable(found, 100));
});

test('corners are pulled inward so they sit on the dark sheet', () => {
  const truth = [{ x: 60, y: 40 }, { x: 260, y: 40 }, { x: 260, y: 200 }, { x: 60, y: 200 }];
  const found = detectDarkSheet(sheetScene(truth));
  assert.ok(found[0].x > 61 && found[0].y > 41 && found[2].x < 259 && found[2].y < 199, JSON.stringify(found));
});

test('gives up when there is no clear sheet', () => {
  const none = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  // With no real corners the helper paints every pixel in the sheet colour, so set it light here.
  assert.equal(detectDarkSheet(sheetScene(none, { specks: 0, sheet: 185 })), null, 'plain light table');
  const filled = detectDarkSheet(sheetScene(none, { bg: 45, specks: 200 }));
  assert.ok(filled, 'a photo filled by the dark sheet should get corners just inside its edges');
  assert.ok(filled[0].x > 5 && filled[0].x < 15 && filled[2].x > 305 && filled[2].y > 225, JSON.stringify(filled));
  const tiny = [{ x: 150, y: 110 }, { x: 170, y: 110 }, { x: 170, y: 130 }, { x: 150, y: 130 }];
  assert.equal(detectDarkSheet(sheetScene(tiny)), null, 'a small dark object');
  const tri = [{ x: 40, y: 200 }, { x: 160, y: 30 }, { x: 160, y: 30 }, { x: 280, y: 200 }];
  assert.equal(detectDarkSheet(sheetScene(tri)), null, 'a dark triangle');
});

// ---------- The real tray test ----------
test('the ICESHIELD tray test: each weighed photo is predicted from the other three within 15%', () => {
  // Measured from the four real photos through the app's steps, corners 3% inside the 55.8 by 35.5 cm sheet.
  const regionM2 = 0.558 * 0.355;
  const samples = [[4, 0.0146], [8, 0.0313], [15, 0.0489], [25, 0.0896]].map(([grams, coverage]) => ({ grams, regionM2, areaLoad: -Math.log(1 - coverage), volumeLoad: 0 }));
  const fit = fitCalibration(samples, 'area');
  assert.ok(Math.abs(fit.k - 1372) < 15, 'k ' + fit.k);
  for (const e of fit.errors) assert.ok(Math.abs(e) < 0.15, 'error ' + e);
});

// ---------- What a reading adds up to ----------
import { impactFor, stormAmountGrams, LITRES_PER_GRAM, roughly, short, whole } from '../impact.ts';

test('impact figures follow from the sourced numbers', () => {
  assert.ok(Math.abs(LITRES_PER_GRAM - 5.06) < 0.01);
  const sheet = 0.558 * 0.355;
  const at = impactFor(69, sheet, 58);
  assert.ok(Math.abs(at.stormGramsOnSheet - 11.5) < 0.1);
  assert.ok(Math.abs(at.overGramsOnSheet - 2.18) < 0.02);
  assert.ok(Math.abs(at.litresOnSheet - 11.0) < 0.2);
  assert.ok(Math.abs(at.seasonExtraTonnes - 7.7) < 0.01);
  assert.equal(Math.round(at.seasonCostLow), 770);
  assert.equal(Math.round(at.seasonCostHigh), 3080);
  const under = impactFor(40, sheet, 58);
  assert.equal(under.overGramsPerM2, 0); assert.equal(under.litresOnSheet, 0); assert.equal(under.seasonCostHigh, 0);
  // The study's own example: 15 ha at 87 against 58 g/m2 over 70 applications is 304 tonnes.
  assert.ok(Math.abs((87 - 58) * 150000 * 70 / 1e6 - 304.5) < 0.1);
  assert.equal(stormAmountGrams(20, 58), 1160);
  assert.equal(roughly(761), '760'); assert.equal(roughly(3046), '3,000'); assert.equal(roughly(0), '0');
  assert.equal(short(7.74), '7.7'); assert.equal(short(31.4), '31'); assert.equal(whole(3080), '3,080');
});

// ---------- Limiting the paid photo check ----------
import { createRateLimiter } from '../rate-limit.ts';

test('the photo check limit allows a burst, then blocks, then recovers', () => {
  const limiter = createRateLimiter(3, 1000);
  assert.deepEqual([0, 10, 20, 30].map((t) => limiter.allow('a', t)), [true, true, true, false]);
  assert.equal(limiter.allow('b', 30), true, 'another visitor is not affected');
  assert.equal(limiter.allow('a', 500), false);
  assert.equal(limiter.allow('a', 1011), true, 'the oldest hit has aged out');
  const small = createRateLimiter(1, 1000, 2);
  for (const k of ['x', 'y', 'z']) small.allow(k, 0);
  assert.equal(small.allow('x', 1), true, 'old visitors are dropped to bound memory');
});
