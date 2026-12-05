import type { CapturedPhoto } from "./photo-store";
import type { Verdict } from "@/lib/types";

/** What the Result screen needs from the estimator. */
export type SaltMeasurement = {
  gramsPerM2: number;
  /** Share of the reference area covered by salt, 0 to 1 */
  coverage: number;
};

/**
 * PLACEHOLDER until Moeen's estimator (web/lib/salt.ts on api-salt-engine) is
 * merged. Swap the body for: read the photo, flatten the square from
 * `photo.corners`, measureSalt, estimate with the calibration.
 * Until then it returns the example from docs/idea.md so the screens work.
 */
export async function measurePhoto(photo: CapturedPhoto): Promise<SaltMeasurement> {
  void photo;
  return DEMO.too_much;
}

/** Sample results for /result?demo=<verdict>, for the design check and a backup demo. */
export const DEMO: Record<Verdict, SaltMeasurement> = {
  no_salt: { gramsPerM2: 0, coverage: 0 },
  within_rate: { gramsPerM2: 41.6, coverage: 0.046 },
  too_much: { gramsPerM2: 74.2, coverage: 0.081 },
  far_too_much: { gramsPerM2: 118.4, coverage: 0.13 },
};
