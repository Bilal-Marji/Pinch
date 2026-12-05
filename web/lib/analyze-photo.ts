// Browser only. The one function the Result screen calls: photo and corners in,
// everything it needs to show out. The full photo is measured here on the device.

import { CALIBRATED, CALIBRATION, REFERENCE, SENSITIVITY } from "./calibration";
import { estimate, flattenQuad, measureSalt, quadIsUsable, quadSides, type Quad, type Warning } from "./salt";
import type { CheckRequest, Verdict } from "./types";
import { isBorderline, reductionPctFor, verdictFor } from "./verdict";

export type PhotoInput = {
  /** Object URL or data URL of the photo, as shown on the Photo screen. */
  url: string;
  /** Corners in the photo's own pixels: top left, top right, bottom right, bottom left. */
  corners: Quad;
};

export type PhotoAnalysis = {
  verdict: Verdict;
  gramsPerM2: number;
  /** Likely range, from how far off the calibration photos were. */
  lowGramsPerM2: number;
  highGramsPerM2: number;
  /** Estimated grams inside the marked reference: the number to compare with the scale. */
  gramsOnReference: number;
  /** Share of the salt above 58 g/m2, whole percent. 0 at or under 58. */
  reductionPct: number;
  /** True when the range crosses 58 or 90, so the verdict is a close call. */
  borderline: boolean;
  coverage: number;
  grains: number;
  /** Things that make the reading less reliable, in plain words. Empty when all is well. */
  notes: { code: Warning; text: string }[];
  /** False until the tray test has been run and its numbers are in lib/calibration.ts. */
  calibrated: boolean;
  /** The marked area seen straight on, with counted salt in red. JPEG data URL. */
  overlayImage: string;
  /** Ready to POST to /api/check. Null when the verdict is no_salt. */
  checkRequest: CheckRequest | null;
};

const NOTE_TEXT: Record<Warning, string> = {
  too_light: "This surface is too light for a reliable reading. Pinch works on dark pavement.",
  bright_patch: "A large bright patch was left out. If it's a reflection, change your angle. If it's a pile of salt, spread it out.",
  clumped: "The salt is clumped, so the real amount may be higher than this reading.",
  patchy: "The salt is spread unevenly. Some spots have much more than others.",
  grains_too_small: "The grains look very small in this photo. Move closer and try again.",
};

const ANALYSIS_LONG_SIDE = 2400; // px, the photo is shrunk to this before measuring
const FLAT_LONG_SIDE = 1400; // px, size of the straight-on view
const UPLOAD_LONG_SIDE = 1024; // px, the copy sent for the photo check

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("We couldn't open that photo."));
    img.src = url;
  });
}

function draw(img: HTMLImageElement, longSide: number) {
  const scale = Math.min(1, longSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("This browser can't read the photo.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { canvas, ctx, scale };
}

export async function analyzePhoto(photo: PhotoInput): Promise<PhotoAnalysis> {
  const img = await loadImage(photo.url);
  const { canvas, ctx, scale } = draw(img, ANALYSIS_LONG_SIDE);
  const corners = photo.corners.map((p) => ({ x: p.x * scale, y: p.y * scale })) as Quad;
  if (!quadIsUsable(corners)) {
    throw new Error("The four corners don't make a square. Drag each circle onto a corner and try again.");
  }

  // Straight-on view of the reference, long side matched to the long side the user marked.
  const sides = quadSides(corners);
  const ratio = REFERENCE.shortSideM / REFERENCE.longSideM;
  const landscape = sides.horizontal >= sides.vertical;
  const flatW = landscape ? FLAT_LONG_SIDE : Math.round(FLAT_LONG_SIDE * ratio);
  const flatH = landscape ? Math.round(FLAT_LONG_SIDE * ratio) : FLAT_LONG_SIDE;
  const flat = flattenQuad(ctx.getImageData(0, 0, canvas.width, canvas.height), corners, flatW, flatH);

  const m = measureSalt(flat, undefined, { sensitivity: SENSITIVITY });
  const referenceM2 = REFERENCE.longSideM * REFERENCE.shortSideM;
  const est = estimate(m, referenceM2, CALIBRATION);
  const verdict = verdictFor(est.gramsPerM2, m.grains < 5 ? 0 : m.coverage);
  const reductionPct = reductionPctFor(est.gramsPerM2);

  // Overlay: the straight-on view with counted salt in red.
  const overlay = document.createElement("canvas");
  overlay.width = flatW;
  overlay.height = flatH;
  const octx = overlay.getContext("2d");
  if (!octx) throw new Error("This browser can't draw the result.");
  const pixels = new ImageData(new Uint8ClampedArray(flat.data), flatW, flatH);
  for (let i = 0; i < m.mask.length; i++) {
    if (m.mask[i] === 1) {
      pixels.data[i * 4] = 255;
      pixels.data[i * 4 + 1] = 40;
      pixels.data[i * 4 + 2] = 40;
    }
  }
  octx.putImageData(pixels, 0, 0);

  // Redrawing through a canvas drops the photo's location data.
  const upload = draw(img, UPLOAD_LONG_SIDE).canvas.toDataURL("image/jpeg", 0.8);

  return {
    verdict,
    gramsPerM2: est.gramsPerM2,
    lowGramsPerM2: est.low,
    highGramsPerM2: est.high,
    gramsOnReference: est.gramsInRegion,
    reductionPct,
    borderline: verdict !== "no_salt" && isBorderline(est.low, est.high),
    coverage: m.coverage,
    grains: m.grains,
    notes: m.warnings.map((code) => ({ code, text: NOTE_TEXT[code] })),
    calibrated: CALIBRATED,
    overlayImage: overlay.toDataURL("image/jpeg", 0.85),
    checkRequest:
      verdict === "no_salt"
        ? null
        : { image: upload, gramsPerM2: est.gramsPerM2, coverage: m.coverage, verdict, reductionPct },
  };
}
