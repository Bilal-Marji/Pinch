// API contract from docs/idea.md. Change only through the integrator.

export type Verdict = "no_salt" | "within_rate" | "too_much" | "far_too_much";

export type CheckRequest = {
  /** JPEG data URL, longest side 1024px or less, location data removed */
  image: string;
  gramsPerM2: number;
  /** Share of the reference area covered by salt, 0 to 1 */
  coverage: number;
  /** Never "no_salt": the browser skips this call in that case */
  verdict: Exclude<Verdict, "no_salt">;
  /** Share of the salt above 58 g/m2, rounded. 0 at or under 58. Claude repeats it. */
  reductionPct: number;
};

export type CheckResponse = {
  usable: boolean;
  /** Why the photo can't be used, in plain words. Null when usable. */
  problem: string | null;
  /** One-line verdict written by Claude. Null when not usable. */
  message: string | null;
};

export type CatchBasin = {
  lat: number;
  lng: number;
  distanceM: number;
};

/** The creek watershed the point falls inside. A watershed has no single point. */
export type Creek = {
  name: string;
  /** Only set for Sixteen Mile Creek and Fourteen Mile Creek */
  chlorideNote: string | null;
  source: string | null;
};

export type NearbyResponse = {
  /** Null when no in-service catch basin is within 300 m */
  catchBasin: CatchBasin | null;
  /** Null outside the mapped area */
  creek: Creek | null;
};

/** GET /api/weather: the next hours of forecast for a spot, as context for the reading. */
export type WeatherResponse = {
  /** How many hours the summary covers (12). */
  hours: number;
  minTempC: number;
  maxTempC: number;
  snowCm: number;
  /** Rain and showers together. */
  rainMm: number;
  /** Freezing rain or freezing drizzle in any hour. */
  freezingRain: boolean;
  /** One plain sentence about whether ice or snow is coming. Never suggests a salt rate. */
  summary: string;
  /** The Town of Oakville's note when it gets colder than -10°C, otherwise null. */
  coldNote: string | null;
  source: { name: string; href: string };
};
