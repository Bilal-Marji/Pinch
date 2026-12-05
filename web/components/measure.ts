import type { CapturedPhoto } from "./photo-store";
import { analyzePhoto } from "@/lib/analyze-photo";
import { saltProfile } from "@/lib/calibration";
import type { Verdict } from "@/lib/types";

/** What the Result screen needs from the estimator. */
export type SaltMeasurement = {
  gramsPerM2: number;
  /** Share of the reference area covered by salt, 0 to 1 */
  coverage: number;
  /** The fields below are filled in for real photos only, not for the demo samples. */
  /** Likely range, from how far off the calibration photos were. */
  lowGramsPerM2?: number;
  highGramsPerM2?: number;
  /** Estimated grams inside the marked reference: the number to compare with a scale. */
  gramsOnReference?: number;
  /** True when the range crosses 58 or 90, so the verdict is a close call. */
  borderline?: boolean;
  /** Things that make the reading less reliable, in plain words. */
  notes?: string[];
  /** The marked area seen straight on, with counted salt in red. JPEG data URL. */
  overlayImage?: string;
  /** False until the tray test numbers are in lib/calibration.ts. */
  calibrated?: boolean;
  /** Name of the salt the reading was worked out for. */
  saltName?: string;
  /** False when the 58 and 90 g/m² marks (a rock-salt study) don't apply to this salt. */
  rockSaltBenchmark?: boolean;
};

/**
 * Measures the salt inside the four corners the user marked. Runs on the device.
 * Throws with a plain message when the corners are crossed or the photo can't be read.
 */
export async function measurePhoto(photo: CapturedPhoto): Promise<SaltMeasurement> {
  const a = await analyzePhoto({ url: photo.url, corners: photo.corners, saltId: photo.saltId });
  return {
    gramsPerM2: a.gramsPerM2,
    // Fewer than five grains is "no salt", whatever the pixel count says.
    coverage: a.verdict === "no_salt" ? 0 : a.coverage,
    lowGramsPerM2: a.lowGramsPerM2,
    highGramsPerM2: a.highGramsPerM2,
    gramsOnReference: a.gramsOnReference,
    borderline: a.borderline,
    notes: a.notes.map((n) => n.text),
    overlayImage: a.overlayImage,
    calibrated: a.calibrated,
    saltName: a.salt.name,
    rockSaltBenchmark: saltProfile(photo.saltId).rockSaltBenchmark !== false,
  };
}

/** Sample results for /result?demo=<verdict>, for the design check and a backup demo. */
export const DEMO: Record<Verdict, SaltMeasurement> = {
  no_salt: { gramsPerM2: 0, coverage: 0 },
  within_rate: { gramsPerM2: 41.6, coverage: 0.046 },
  too_much: { gramsPerM2: 74.2, coverage: 0.081 },
  far_too_much: { gramsPerM2: 118.4, coverage: 0.13 },
};
