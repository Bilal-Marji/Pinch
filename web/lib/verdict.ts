import type { Verdict } from "./types";

// LSRCA, Friction and Parking Lots, Technical Bulletin Vol. 3 (2020).
// 58 g/m2 is the rate suggested for a moderate winter event. We use it as a
// ceiling, never as "the right amount".
export const STORM_RATE_G_PER_M2 = 58;
// Typical real-world parking-lot rates in the same bulletin were near 90 g/m2.
export const FAR_TOO_MUCH_G_PER_M2 = 90;

export const RATE_SOURCE =
  "https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf";

// Below this share of the reference area covered, the result is "No salt found".
// Placeholder: set from the empty-tray photo in the kill test. By our estimate 58 g/m2
// of rock salt covers only about 1% of the surface, so this has to sit well under that.
export const MIN_COVERAGE = 0.0005;

export function verdictFor(gramsPerM2: number, coverage: number): Verdict {
  if (coverage < MIN_COVERAGE) return "no_salt";
  if (gramsPerM2 <= STORM_RATE_G_PER_M2) return "within_rate";
  if (gramsPerM2 <= FAR_TOO_MUCH_G_PER_M2) return "too_much";
  return "far_too_much";
}

/** Share of the salt above the storm rate, as a whole percent. 0 at or under 58. */
export function reductionPctFor(gramsPerM2: number): number {
  if (gramsPerM2 <= STORM_RATE_G_PER_M2) return 0;
  return Math.round(((gramsPerM2 - STORM_RATE_G_PER_M2) / gramsPerM2) * 100);
}

/** True when the estimate's range crosses a threshold, so the verdict is a close call. */
export function isBorderline(low: number, high: number): boolean {
  return [STORM_RATE_G_PER_M2, FAR_TOO_MUCH_G_PER_M2].some((mark) => low <= mark && high > mark);
}
