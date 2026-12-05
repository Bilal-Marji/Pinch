import type { Verdict } from "./types";

// Ontario benchmark from the LSRCA parking-lot study:
// https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf
export const BENCHMARK_G_PER_M2 = 58;
// Contractors in the same study were observed near 90 g/m2.
export const FAR_TOO_MUCH_G_PER_M2 = 90;

export const BENCHMARK_SOURCE =
  "https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf";

export function verdictFor(gramsPerM2: number): Verdict {
  if (gramsPerM2 <= BENCHMARK_G_PER_M2) return "about_right";
  if (gramsPerM2 <= FAR_TOO_MUCH_G_PER_M2) return "too_much";
  return "far_too_much";
}
