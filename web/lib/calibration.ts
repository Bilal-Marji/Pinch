import type { Calibration } from "./salt";

// NOT YET CALIBRATED. These numbers are replaced by the output of the tray test
// (weighed salt photographed on the demo tray). Until then `k` is a physics estimate:
// a 3 mm grain of rock salt (2.16 g/cm3) weighs about 6,500 g for every square metre it covers.
export const CALIBRATED = false;

export const CALIBRATION: Calibration = {
  model: "area",
  k: 6500,
  relError: 0.3,
  samples: 0,
  salt: "rock salt (estimate, not yet calibrated)",
  date: "2026-12-05",
};

/** Inside size of the reference the user marks with the four corners: the demo tray. */
export const REFERENCE = { longSideM: 0.4, shortSideM: 0.3 };

/** Brightness step above the pavement that counts as salt. Tuned in the tray test. */
export const SENSITIVITY = 40;
