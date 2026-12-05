// Finds the dark reference sheet in a photo so the four corners can be placed for the user.
// Pure functions on raw pixels, like salt.ts: no DOM, no network.

import type { Point, Quad, Rgba } from "./salt";

/** Twice the signed area of triangle a, b, c. */
function cross(a: Point, b: Point, c: Point): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function polygonArea(points: Point[]): number {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i], q = points[(i + 1) % points.length];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}

function convexHull(points: Point[]): Point[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (pts.length < 3) return pts;
  const lower: Point[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Point[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

/** Otsu's method: the brightness that best splits the photo into a dark group and a light group. */
function splitLevel(hist: Uint32Array, total: number): number {
  let sumAll = 0;
  for (let v = 0; v < 256; v++) sumAll += v * hist[v];
  let sumDark = 0, nDark = 0, best = 0, level = 127;
  for (let v = 0; v < 256; v++) {
    nDark += hist[v];
    if (nDark === 0) continue;
    const nLight = total - nDark;
    if (nLight === 0) break;
    sumDark += v * hist[v];
    const between = nDark * nLight * (sumDark / nDark - (sumAll - sumDark) / nLight) ** 2;
    if (between > best) { best = between; level = v; }
  }
  return level;
}

/**
 * Looks for one large dark four-sided shape (the reference sheet or tray) on a lighter
 * background. Returns its corners in the image's own pixels, in the order top left,
 * top right, bottom right, bottom left, pulled slightly inward so they sit on the dark
 * surface. Returns null when there is no clear dark sheet, for example when the whole
 * photo is dark pavement, so the caller can fall back to default corners.
 *
 * Meant for a small copy of the photo (about 300 px on the long side).
 */
export function detectDarkSheet(img: Rgba, inset = 0.03): Quad | null {
  const w = img.width, h = img.height, n = w * h, d = img.data;
  if (w < 16 || h < 16) return null;

  const lum = new Uint8Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const l = ((d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000) | 0;
    lum[i] = l;
    hist[l]++;
  }
  const level = splitLevel(hist, n);
  let darkSum = 0, darkN = 0, lightSum = 0, lightN = 0;
  for (let v = 0; v < 256; v++) {
    if (v <= level) { darkSum += v * hist[v]; darkN += hist[v]; } else { lightSum += v * hist[v]; lightN += hist[v]; }
  }
  // The whole photo is dark with only small bright specks: the sheet fills the frame
  // (or the photo was cropped to it), so the corners go just inside the photo's edges.
  const median = (() => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n / 2) return v; } return 255; })();
  let nearMedian = 0;
  for (let v = Math.max(0, median - 45); v <= Math.min(255, median + 45); v++) nearMedian += hist[v];
  if (median < 140 && nearMedian > 0.85 * n) {
    const dx = w * inset, dy = h * inset;
    return [{ x: dx, y: dy }, { x: w - dx, y: dy }, { x: w - dx, y: h - dy }, { x: dx, y: h - dy }];
  }

  // No clear dark-on-light scene: nothing to find.
  if (darkN === 0 || lightN === 0 || lightSum / lightN - darkSum / darkN < 40) return null;

  // Largest connected dark area.
  const label = new Int32Array(n);
  const stack = new Int32Array(n);
  let bestId = 0, bestArea = 0, nextId = 0;
  for (let start = 0; start < n; start++) {
    if (lum[start] > level || label[start]) continue;
    const id = ++nextId;
    let top = 0, area = 0;
    stack[top++] = start;
    label[start] = id;
    while (top > 0) {
      const p = stack[--top];
      area++;
      const x = p % w;
      if (x > 0 && lum[p - 1] <= level && !label[p - 1]) { label[p - 1] = id; stack[top++] = p - 1; }
      if (x < w - 1 && lum[p + 1] <= level && !label[p + 1]) { label[p + 1] = id; stack[top++] = p + 1; }
      if (p >= w && lum[p - w] <= level && !label[p - w]) { label[p - w] = id; stack[top++] = p - w; }
      if (p < n - w && lum[p + w] <= level && !label[p + w]) { label[p + w] = id; stack[top++] = p + w; }
    }
    if (area > bestArea) { bestArea = area; bestId = id; }
  }
  // Too small to be the sheet.
  if (bestArea < 0.08 * n) return null;

  // Outline: the leftmost and rightmost pixel of the area on every row.
  const outline: Point[] = [];
  for (let y = 0; y < h; y++) {
    let first = -1, last = -1;
    for (let x = 0; x < w; x++) {
      if (label[y * w + x] === bestId) { if (first < 0) first = x; last = x; }
    }
    if (first >= 0) { outline.push({ x: first, y }, { x: last + 1, y }, { x: first, y: y + 1 }, { x: last + 1, y: y + 1 }); }
  }
  const hull = convexHull(outline);
  if (hull.length < 4) return null;

  // Thin the outline to at most 24 points by dropping the least important one each time,
  // then take the four that enclose the most area: for a four-sided sheet, its corners.
  while (hull.length > 24) {
    let drop = 0, least = Infinity;
    for (let i = 0; i < hull.length; i++) {
      const a = Math.abs(cross(hull[(i + hull.length - 1) % hull.length], hull[i], hull[(i + 1) % hull.length]));
      if (a < least) { least = a; drop = i; }
    }
    hull.splice(drop, 1);
  }
  let quad: Point[] | null = null, quadArea = 0;
  const m = hull.length;
  for (let a = 0; a < m - 3; a++) for (let b = a + 1; b < m - 2; b++) for (let c = b + 1; c < m - 1; c++) for (let e = c + 1; e < m; e++) {
    const area = polygonArea([hull[a], hull[b], hull[c], hull[e]]);
    if (area > quadArea) { quadArea = area; quad = [hull[a], hull[b], hull[c], hull[e]]; }
  }
  // The dark area must actually be four-sided: its quad should match its own size.
  if (!quad || quadArea < 0.85 * bestArea || quadArea > 1.25 * bestArea) return null;

  // Order: clockwise on screen starting from the top left corner, then pull inward.
  const cx = quad.reduce((s, p) => s + p.x, 0) / 4, cy = quad.reduce((s, p) => s + p.y, 0) / 4;
  quad.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
  let first = 0;
  for (let i = 1; i < 4; i++) if (quad[i].x + quad[i].y < quad[first].x + quad[first].y) first = i;
  const ordered = [0, 1, 2, 3].map((i) => quad![(first + i) % 4]);

  // No side may be tiny next to the longest one: that is two points on the same corner.
  const sideLengths = ordered.map((p, i) => Math.hypot(ordered[(i + 1) % 4].x - p.x, ordered[(i + 1) % 4].y - p.y));
  if (Math.min(...sideLengths) < 0.15 * Math.max(...sideLengths)) return null;

  // Every corner must be a real corner. A nearly straight or very sharp one means the dark
  // area is some other shape, such as a triangle.
  for (let i = 0; i < 4; i++) {
    const p = ordered[i], a = ordered[(i + 3) % 4], b = ordered[(i + 1) % 4];
    const ux = a.x - p.x, uy = a.y - p.y, vx = b.x - p.x, vy = b.y - p.y;
    const lengths = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    if (lengths === 0) return null;
    const angle = (Math.acos(Math.min(1, Math.max(-1, (ux * vx + uy * vy) / lengths))) * 180) / Math.PI;
    if (angle < 25 || angle > 155) return null;
  }
  return ordered.map((p) => ({
    x: Math.min(w, Math.max(0, p.x + (cx - p.x) * inset)),
    y: Math.min(h, Math.max(0, p.y + (cy - p.y) * inset)),
  })) as Quad;
}
