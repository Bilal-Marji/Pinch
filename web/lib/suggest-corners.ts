// Browser only. Places the four corners on the dark reference sheet for the user,
// so they only need to adjust them. Runs on the device in a few milliseconds.

import { detectDarkSheet } from "./detect-reference";
import type { Quad } from "./salt";

const SEARCH_LONG_SIDE = 320; // px, a small copy is enough to find the sheet

/**
 * Returns the sheet's corners in the photo's own pixels (top left, top right, bottom right,
 * bottom left), or null when no clear dark sheet is found. On null, keep the default corners.
 */
export async function suggestCorners(url: string): Promise<Quad | null> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("We couldn't open that photo."));
    el.src = url;
  });
  const scale = Math.min(1, SEARCH_LONG_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const found = detectDarkSheet(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (!found) return null;
  return found.map((p) => ({ x: p.x / scale, y: p.y / scale })) as Quad;
}
