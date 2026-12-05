// Where does salt on this spot go?
// Finds the nearest in-service storm drain (Town of Oakville catch basins) and the
// watershed the spot sits in (Conservation Halton watershed areas, served by the Town).
// No network calls: both data sets are loaded once from JSON.

export type Watershed = { name: string; hectares: number; rings: number[][] };

export type DrainLookupResult = {
  /** Nearest storm drain, or null when none is within maxDrainMetres. */
  drain: { lat: number; lon: number; distanceM: number } | null;
  /** How many storm drains are within countRadiusM of the spot. */
  drainsNearby: number;
  /** Name of the creek watershed the spot is in, or null when outside the mapped area. */
  creek: string | null;
  /** True when the spot is in the strip that drains straight to Lake Ontario. */
  drainsToLake: boolean;
};

const M_PER_DEG_LAT = 110_540;
const M_PER_DEG_LON = 111_320;

function inRing(lon: number, lat: number, ring: number[]): boolean {
  // Even-odd ray casting over a flat [lon, lat, lon, lat, ...] ring.
  let inside = false;
  const n = ring.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = ring[2 * i], yi = ring[2 * i + 1];
    const xj = ring[2 * j], yj = ring[2 * j + 1];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inWatershed(lon: number, lat: number, w: Watershed): boolean {
  // Even-odd across all rings, so holes are handled without knowing ring direction.
  let inside = false;
  for (const ring of w.rings) if (inRing(lon, lat, ring)) inside = !inside;
  return inside;
}

export function createDrainLookup(
  drains: number[],            // flat [lon, lat, lon, lat, ...]
  watersheds: Watershed[],
  opts: { maxDrainMetres?: number; countRadiusM?: number } = {},
) {
  const maxDrain = opts.maxDrainMetres ?? 300;
  const countRadius = opts.countRadiusM ?? 100;
  const isLakeStrip = (w: Watershed) => /^Regulated Area/i.test(w.name);
  // Named creek watersheds are checked before the lake and bay strips.
  const ordered = [...watersheds].sort((a, b) => Number(isLakeStrip(a)) - Number(isLakeStrip(b)));

  return function lookup(lat: number, lon: number): DrainLookupResult {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error('lookup needs a numeric latitude and longitude');
    }
    const kx = M_PER_DEG_LON * Math.cos((lat * Math.PI) / 180);
    let best = Infinity, bestI = -1, nearby = 0;
    for (let i = 0; i < drains.length; i += 2) {
      const dx = (drains[i] - lon) * kx;
      const dy = (drains[i + 1] - lat) * M_PER_DEG_LAT;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) { best = d2; bestI = i; }
      if (d2 <= countRadius * countRadius) nearby++;
    }
    const dist = Math.sqrt(best);
    const drain = bestI >= 0 && dist <= maxDrain
      ? { lat: drains[bestI + 1], lon: drains[bestI], distanceM: Math.round(dist) }
      : null;

    const hit = ordered.find((w) => inWatershed(lon, lat, w)) ?? null;
    return {
      drain,
      drainsNearby: nearby,
      creek: hit && !isLakeStrip(hit) ? hit.name : null,
      drainsToLake: Boolean(hit && isLakeStrip(hit) && /Lake Ontario/i.test(hit.name)),
    };
  };
}
