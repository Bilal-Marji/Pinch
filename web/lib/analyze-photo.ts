// Browser only. The one function the Result screen calls: photo and corners in,
// everything it needs to show out. The full photo is measured here on the device.

import { REFERENCE, saltProfile, type SaltProfile } from "./calibration";
import { estimate, estimateTilt, flattenQuad, flattenedSize, measureSalt, quadIsUsable, type Quad, type Warning } from "./salt";
import type { CheckRequest, Verdict } from "./types";
import { isBorderline, reductionPctFor, verdictFor } from "./verdict";

export type PhotoInput = {
  /** Object URL or data URL of the photo, as shown on the Photo screen. */
  url: string;
  /** Corners in the photo's own pixels: top left, top right, bottom right, bottom left. */
  corners: Quad;
  /** Which salt was spread: an id from SALTS in lib/calibration.ts. Uses the default when left out. */
  saltId?: string;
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
  notes: { code: Warning | "angled"; text: string }[];
  /** How far from straight above the photo was taken, in degrees. 0 is directly overhead. */
  tiltDegrees: number;
  /** False until the tray test has been run for this salt and its numbers are in lib/calibration.ts. */
  calibrated: boolean;
  /** The salt profile the reading was worked out with. */
  salt: { id: string; name: string; description: string; listedRate: SaltProfile["listedRate"] | null };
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
const FLAT_LONG_SIDE = 1400; // px, largest size of the straight-on view
/** Past this camera angle the reading is flagged as less certain: we calibrated from straight above. */
const ANGLE_NOTE_DEGREES = 30;
/** Past this angle the far side of the sheet is too squashed to count grains on. */
const ANGLE_LIMIT_DEGREES = 60;
const MIN_SQUARE_PX = 500; // px, the marked square's long side must be at least this big in the photo
/** Colour that marks counted salt in the overlay picture: the red from DESIGN.md (#C8392D). */
const OVERLAY_RGB = [200, 57, 45] as const;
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
  // It is never drawn larger than the square appears in the photo: enlarging would blur the
  // grains and make the reading depend on how far away the camera was.
  const tilt = estimateTilt(corners, REFERENCE.longSideM / REFERENCE.shortSideM);
  if (tilt.degrees > ANGLE_LIMIT_DEGREES) {
    throw new Error("This photo is too side-on to measure. Hold the phone more directly over the sheet, then retake.");
  }
  const size = flattenedSize(corners, REFERENCE.shortSideM / REFERENCE.longSideM, FLAT_LONG_SIDE, tilt.longSideVertical);
  if (size.longSidePx < MIN_SQUARE_PX) {
    throw new Error("The square is too small in the photo. Move closer so it fills most of the frame, then retake.");
  }
  const flatW = size.width;
  const flatH = size.height;
  const flat = flattenQuad(ctx.getImageData(0, 0, canvas.width, canvas.height), corners, flatW, flatH);

  const salt = saltProfile(photo.saltId);
  const m = measureSalt(flat, undefined, { sensitivity: salt.sensitivity, maxChroma: salt.maxChroma });

  // A large bright area is left out of the count, so a heap of salt would read as almost
  // nothing. No verdict in that case: ask for a retake.
  if (m.warnings.includes("bright_patch")) {
    throw new Error(
      "There's a large bright area in the square. Spread out any pile of salt, avoid reflections, and keep the corners on the dark surface. Then retake.",
    );
  }
  if (m.warnings.includes("grains_too_small")) {
    throw new Error("The grains are too small to count in this photo. Move closer, then retake.");
  }
  const referenceM2 = REFERENCE.longSideM * REFERENCE.shortSideM;
  const straightOn = estimate(m, referenceM2, salt.calibration);
  // Seen from the side, each grain also shows its height, so it covers more of the picture.
  // A salt with a measured sideViewGain is corrected for that; without one the reading is left as it is.
  const sideView = 1 + (salt.sideViewGain ?? 0) * Math.tan((tilt.degrees * Math.PI) / 180);
  const est = {
    gramsPerM2: straightOn.gramsPerM2 / sideView,
    low: straightOn.low / sideView,
    high: straightOn.high / sideView,
    gramsInRegion: straightOn.gramsInRegion / sideView,
  };
  const verdict = verdictFor(est.gramsPerM2, m.grains < salt.minPieces ? 0 : m.coverage);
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
      pixels.data[i * 4] = OVERLAY_RGB[0];
      pixels.data[i * 4 + 1] = OVERLAY_RGB[1];
      pixels.data[i * 4 + 2] = OVERLAY_RGB[2];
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
    notes: [
      ...m.warnings.map((code) => ({ code, text: NOTE_TEXT[code] })),
      ...(tilt.degrees > ANGLE_NOTE_DEGREES
        ? [{
            code: "angled" as const,
            text: `This photo was taken about ${Math.round(tilt.degrees / 5) * 5}° away from straight above. We calibrated from straight above, so this reading is less certain.`,
          }]
        : []),
    ],
    tiltDegrees: tilt.degrees,
    calibrated: salt.calibrated,
    salt: { id: salt.id, name: salt.name, description: salt.description, listedRate: salt.listedRate ?? null },
    overlayImage: overlay.toDataURL("image/jpeg", 0.85),
    checkRequest:
      verdict === "no_salt"
        ? null
        : { image: upload, gramsPerM2: est.gramsPerM2, coverage: m.coverage, verdict, reductionPct },
  };
}
