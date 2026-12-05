import type { Corners } from "./photo-store";

/**
 * A quick, rough "is there salt in the square?" check for the scanner chip.
 * It only guides the user while they line up the corners; the real
 * measurement is Moeen's estimator, run after "Check this photo".
 */
export type QuickCheck = "salt" | "no_salt" | "misaligned";

// Downscaled long side. Big enough that one grain in a 12 MP photo, even far away on an
// angled shot, still stands out from the pavement after the pixels are averaged.
const SIZE = 800;

/** Brightness (0 to 255) of each pixel of a small copy of the photo. */
export type SmallImage = { luma: Uint8Array; w: number; h: number; scale: number };

/** Keep only the brightness of each RGBA pixel. */
export function toSmallImage(data: Uint8ClampedArray, w: number, h: number, scale: number): SmallImage {
  const luma = new Uint8Array(w * h);
  for (let p = 0, i = 0; p < luma.length; p++, i += 4) {
    luma[p] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }
  return { luma, w, h, scale };
}

/** Draw the photo once at a small size and keep its brightness. */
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
  return toSmallImage(ctx.getImageData(0, 0, w, h).data, w, h, scale);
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
  // Only scan the box around the square.
  const x0 = Math.max(0, Math.floor(Math.min(...poly.map((p) => p[0]))));
  const x1 = Math.min(img.w - 1, Math.ceil(Math.max(...poly.map((p) => p[0]))));
  const y0 = Math.max(0, Math.floor(Math.min(...poly.map((p) => p[1]))));
  const y1 = Math.min(img.h - 1, Math.ceil(Math.max(...poly.map((p) => p[1]))));
  const inSquare: number[] = [];
  let sum = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!inside(x + 0.5, y + 0.5, poly)) continue;
      const l = img.luma[y * img.w + x];
      inSquare.push(l);
      sum += l;
    }
  }
  if (inSquare.length === 0) return "misaligned";
  const mean = sum / inSquare.length;
  // Salt shows as small specks well above the pavement around them. No fixed brightness
  // floor: on dim or angled photos the grains are bright only next to the dark sheet.
  let bright = 0;
  for (const l of inSquare) if (l > mean + 45) bright++;
  return bright / inSquare.length > 0.004 ? "salt" : "no_salt";
}
