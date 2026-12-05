import type { Calibration } from "./salt";

/**
 * One kind of salt the app can measure. Grain size and shape differ between products, so
 * each one needs its own calibration from the tray test (weighed amounts photographed on
 * the reference sheet). A salt is only offered as measured once `calibrated` is true.
 */
export type SaltProfile = {
  id: string;
  /** Name shown to the user. */
  name: string;
  /** False while the numbers below are estimates and no tray test has been done for it. */
  calibrated: boolean;
  calibration: Calibration;
  /** Fewer pieces than this in the square reads as "no salt". Coarse salt needs a low number. */
  minPieces: number;
  /** Salt is white or grey; pieces more colourful than this are ignored. Raise it for dyed salt. */
  maxChroma: number;
  /** Brightness step above the pavement that counts as salt. Tuned in the tray test. */
  sensitivity: number;
};

// To add a salt: run the tray test with it, then paste the calibration it prints here
// and set `calibrated` to true. Until then `k` is a physics estimate (grain size times
// the density of rock salt, 2.16 g/cm3) and the app says the reading is uncalibrated.
// Screens should only offer salts where `calibrated` is true, once at least one is.
export const SALTS: SaltProfile[] = [
  {
    id: "coarse-driveway",
    name: "Coarse driveway ice salt",
    calibrated: false,
    calibration: { model: "volume", k: 1_500_000, relError: 0.3, samples: 0, salt: "coarse driveway ice salt (not yet calibrated)", date: "2026-12-05" },
    minPieces: 2,
    maxChroma: 70,
    sensitivity: 40,
  },
  {
    id: "fine-rock-salt",
    name: "Fine rock salt",
    calibrated: false,
    calibration: { model: "area", k: 6500, relError: 0.3, samples: 0, salt: "fine rock salt (estimate, not yet calibrated)", date: "2026-12-05" },
    minPieces: 5,
    maxChroma: 70,
    sensitivity: 40,
  },
];

export const DEFAULT_SALT_ID = "coarse-driveway";

/** The profile for an id, or the default one when the id is missing or unknown. */
export function saltProfile(id?: string | null): SaltProfile {
  return SALTS.find((s) => s.id === id) ?? SALTS.find((s) => s.id === DEFAULT_SALT_ID) ?? SALTS[0];
}

/** Inside size of the reference the user marks with the four corners: half a sheet of black construction paper. */
export const REFERENCE = { longSideM: 0.558, shortSideM: 0.355 };
