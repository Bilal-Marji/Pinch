import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quickCheck, toSmallImage } from '../../components/salt-check.ts';

// A drawn 12 MP photo (3000 by 4000): grey pavement, the dark sheet, and small white grains.
// It is shrunk the way the browser does (average of each block of pixels), then checked.
const W = 3000;
const H = 4000;
// Sheet corners as the camera sees it straight on and at 45 degrees (from angle.test.mjs, doubled).
const VIEWS = {
  0: [[530, 476], [2470, 476], [2470, 3524], [530, 3524]],
  45: [[954, 1392], [2046, 1392], [2418, 3022], [582, 3022]],
};

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function inside(x, y, poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Draw the photo, shrink it to 800 px long side, and run the chip's check on it. */
function check(view, grains, grainSize) {
  const poly = VIEWS[view];
  const rand = rng(7);
  const full = new Uint8Array(W * H);
  const [minY, maxY] = [Math.min(...poly.map((p) => p[1])), Math.max(...poly.map((p) => p[1]))];
  for (let y = 0; y < H; y++) {
    const rowMaybeSheet = y >= minY && y <= maxY;
    for (let x = 0; x < W; x++) {
      const base = rowMaybeSheet && inside(x + 0.5, y + 0.5, poly) ? 28 : 75;
      full[y * W + x] = base + Math.round((rand() - 0.5) * 16); // pavement and paper texture
    }
  }
  let placed = 0;
  while (placed < grains) {
    const x = Math.floor(rand() * W);
    const y = Math.floor(rand() * H);
    if (!inside(x, y, poly)) continue;
    for (let dy = 0; dy < grainSize; dy++)
      for (let dx = 0; dx < grainSize; dx++) full[(y + dy) * W + (x + dx)] = 215;
    placed++;
  }
  const f = 5; // 4000 / 5 = 800
  const w = W / f;
  const h = H / f;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) s += full[(y * f + dy) * W + x * f + dx];
      const v = s / (f * f);
      const i = (y * w + x) * 4;
      rgba[i] = rgba[i + 1] = rgba[i + 2] = v;
      rgba[i + 3] = 255;
    }
  const corners = poly.map(([x, y]) => ({ x, y }));
  return quickCheck(toSmallImage(rgba, w, h, 1 / f), corners);
}

test('salt is found on a straight-on photo', () => {
  assert.equal(check(0, 1500, 6), 'salt');
});

test('small grains on a 45 degree photo are still found', () => {
  // Far grains on an angled shot are only a few pixels wide.
  assert.equal(check(45, 1500, 3), 'salt');
});

test('a bare sheet is not mistaken for salt', () => {
  assert.equal(check(0, 0, 0), 'no_salt');
  assert.equal(check(45, 0, 0), 'no_salt');
});
