import type { Corners } from "./photo-store";

/**
 * A quick, rough "is there salt in the square?" check for the scanner chip.
 * It only guides the user while they line up the corners; the real
 * measurement is Moeen's estimator, run after "Check this photo".
 */
export type QuickCheck = "salt" | "no_salt" | "misaligned";

const SIZE = 200; // downscaled long side; enough to see grains, cheap to scan

export type SmallImage = { data: Uint8ClampedArray; w: number; h: number; scale: number };

/** Draw the photo once at a small size and keep its pixels. */
export async function loadSmall(url: string, width: number, height: number): Promise<SmallImage> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, SIZE / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  return { data: ctx.getImageData(0, 0, w, h).data, w, h, scale };
}

function inside(x: number, y: number, poly: [number, number][]) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function area(poly: [number, number][]) {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j][0] + poly[i][0]) * (poly[j][1] - poly[i][1]);
  return Math.abs(a / 2);
}

/** Share of bright, salt-like pixels inside the marked square, from the small image. */
export function quickCheck(img: SmallImage, corners: Corners): QuickCheck {
  const poly = corners.map((c) => [c.x * img.scale, c.y * img.scale] as [number, number]);
  // A crossed or tiny square means the circles aren't on the corners yet.
  if (area(poly) < img.w * img.h * 0.03) return "misaligned";
  let n = 0;
  let sum = 0;
  const lumas: number[] = [];
  for (let y = 0; y < img.h; y++) {
    for (let x = 0; x < img.w; x++) {
      if (!inside(x + 0.5, y + 0.5, poly)) continue;
      const i = (y * img.w + x) * 4;
      const l = 0.2126 * img.data[i] + 0.7152 * img.data[i + 1] + 0.0722 * img.data[i + 2];
      lumas.push(l);
      sum += l;
      n++;
    }
  }
  if (n === 0) return "misaligned";
  const mean = sum / n;
  // Salt shows as small bright specks well above the pavement around them.
  const bright = lumas.filter((l) => l > Math.max(160, mean + 45)).length;
  return bright / n > 0.004 ? "salt" : "no_salt";
}
