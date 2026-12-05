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
  /** One line saying what the product is, for the picker and the result. */
  description: string;
  /** A spreading rate published for this exact product, when one exists, with where it comes from. */
  listedRate?: { gramsPerM2: number; label: string; href: string };
  /**
   * How much more of the picture this salt's grains cover when seen from the side, per unit of
   * tan(camera angle). Measured by photographing one weighed sheet from above and at an angle.
   * Leave out until measured: angled photos are then read uncorrected and flagged as less certain.
   */
  sideViewGain?: number;
  /** False while the numbers below are estimates and no tray test has been done for it. */
  calibrated: boolean;
  calibration: Calibration;
  /** Fewer pieces than this in the square reads as "no salt". Coarse salt needs a low number. */
  minPieces: number;
  /** Salt is white or grey; pieces more colourful than this are ignored. Raise it for dyed salt. */
  maxChroma: number;
  /** Brightness step above the pavement that counts as salt. Tuned in the tray test. */
  sensitivity: number;
  /**
   * The tray test behind the calibration: each weighed amount, and what the app measured for
   * it when calibrated on the other photos only. Shown to the user as the accuracy check.
   */
  trayTest?: { date: string; rows: { weighedG: number; measuredG: number }[] };
  /**
   * False when the 58 and 90 g/m2 marks (from a study of rock salt) don't apply to this
   * compound. The Result screen then says the verdict is only a rough guide.
   */
  rockSaltBenchmark?: boolean;
};

// Used for every salt that hasn't had its own tray test: the ICESHIELD calibration (a
// rock-salt product), with a wider error. Grain size, shape and density differ between
// products, so these readings are labelled as estimates on screen.
const TYPICAL: Pick<SaltProfile, "calibrated" | "calibration" | "minPieces" | "maxChroma" | "sensitivity"> = {
  calibrated: false,
  calibration: { model: "area", k: 1372, relError: 0.4, samples: 0, salt: "typical value from the ICESHIELD tray test", date: "2026-12-05" },
  minPieces: 5,
  maxChroma: 70,
  sensitivity: 40,
};

// To add a salt: run the tray test with it, then paste the calibration it prints here
// and set `calibrated` to true. Until then `k` is a physics estimate (grain size times
// the density of rock salt, 2.16 g/cm3) and the app says the reading is uncalibrated.
// Screens should only offer salts where `calibrated` is true, once at least one is.
export const SALTS: SaltProfile[] = [
  {
    id: "iceshield",
    name: "ICESHIELD Premium ice melter",
    // Tillsonbrands safety data sheet (2017): "Other Identifiers: Sodium Chloride, Rock Salt".
    description: "Sodium chloride with calcium magnesium acetate added",
    listedRate: {
      // 44 lb is 19,958 g and 10,000 sq ft is 929 m2: 21.5 g/m2. The maker publishes no rate.
      gramsPerM2: 21.5,
      label: "A retailer lists coverage of 10,000 sq ft per 44 lb bag",
      href: "https://www.siteone.ca/en/iceshield-ice-shield-premium-ice-melter-w-cma-20-kg/p/463134",
    },
    // Tray test, 2026-12-05: 4, 8, 15 and 25 g weighed on a kitchen scale, spread on the
    // reference sheet and photographed from above. Run through the same steps as the app,
    // with the corners 3% inside the sheet's edge (where suggestCorners puts them), predicting
    // each photo from the other three was off by 0%, +9%, -11% and +7%.
    // The salt was kept off the sheet's edges, so k shifts with how much edge is marked:
    // 1430 at 2% inside, 1372 at 3%, 1264 at 5%. Mark the whole sheet.
    calibrated: true,
    calibration: { model: "area", k: 1372, relError: 0.11, samples: 4, salt: "ICESHIELD Premium ice melter", date: "2026-12-05" },
    trayTest: {
      date: "2026-12-05",
      rows: [
        { weighedG: 4, measuredG: 4.0 },
        { weighedG: 8, measuredG: 8.7 },
        { weighedG: 15, measuredG: 13.3 },
        { weighedG: 25, measuredG: 26.7 },
      ],
    },
    minPieces: 5,
    maxChroma: 70,
    sensitivity: 40,
  },
  { id: "sodium-chloride", name: "Sodium chloride (rock salt)", description: "Plain rock salt", ...TYPICAL },
  { id: "calcium-chloride", name: "Calcium chloride", description: "Pellets or flakes", rockSaltBenchmark: false, ...TYPICAL },
  { id: "magnesium-chloride", name: "Magnesium chloride", description: "Flakes or pellets", rockSaltBenchmark: false, ...TYPICAL },
  { id: "potassium-chloride", name: "Potassium chloride", description: "Often sold as pet or plant safe", rockSaltBenchmark: false, ...TYPICAL },
  { id: "cma", name: "Calcium magnesium acetate (CMA)", description: "Chloride free", rockSaltBenchmark: false, ...TYPICAL },
  { id: "other", name: "Other or not sure", description: "We assume a typical rock salt", ...TYPICAL },
];

export const DEFAULT_SALT_ID = "iceshield";

/** The profile for an id, or the default one when the id is missing or unknown. */
export function saltProfile(id?: string | null): SaltProfile {
  return SALTS.find((s) => s.id === id) ?? SALTS.find((s) => s.id === DEFAULT_SALT_ID) ?? SALTS[0];
}

/** Inside size of the reference the user marks with the four corners: half a sheet of black construction paper. */
export const REFERENCE = { longSideM: 0.558, shortSideM: 0.355 };
