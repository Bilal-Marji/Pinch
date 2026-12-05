// API contract from docs/idea.md. Change only through the integrator.

export type Verdict = "about_right" | "too_much" | "far_too_much";

export type CheckRequest = {
  /** JPEG data URL, longest side 1024px or less, location data removed */
  image: string;
  gramsPerM2: number;
  /** Share of the reference area covered by salt, 0 to 1 */
  coverage: number;
  verdict: Verdict;
};

export type CheckResponse = {
  usable: boolean;
  /** Why the photo can't be used, in plain words. Null when usable. */
  problem: string | null;
  /** One-line verdict written by Claude. Null when not usable. */
  message: string | null;
};

export type CatchBasin = {
  id: string;
  lat: number;
  lng: number;
  distanceM: number;
};

export type Creek = {
  name: string;
  lat: number;
  lng: number;
  distanceM: number;
  /** Only set for the two creeks Conservation Halton names */
  chlorideNote: string | null;
  source: string | null;
};

export type NearbyResponse = {
  catchBasin: CatchBasin | null;
  creek: Creek | null;
};
