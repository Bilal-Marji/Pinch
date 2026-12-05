import "server-only";
import drains from "./data/drains.json";
import watersheds from "./data/watersheds.json";
import { createDrainLookup, type Watershed } from "./drainLookup";
import type { NearbyResponse } from "./types";

// Server only: the bundled data is about 1 MB, so never import this from a screen.
// Data downloaded 2026-12-05 from maps.oakville.ca/oakgis/rest/services:
//   PGIS_BULK/STM_CatchBasin (Town of Oakville, in-service catch basins)
//   Hosted/CH_Watersheds (Conservation Halton watershed areas)

export const CHLORIDE_SOURCE =
  "https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf";

// Wording follows page 35 of the source exactly: "at least one sample", never "is over".
const CHLORIDE_NOTES: Record<string, string> = {
  "Sixteen Mile Creek":
    "Conservation Halton lists Sixteen Mile Creek Main Branch at Speers Rd among sites where at least one sample in a recent five-year period exceeded the provincial chloride guideline.",
  "Fourteen Mile Creek":
    "Conservation Halton lists Fourteen Mile Creek at Lakeshore Rd among sites where at least one sample in a recent five-year period exceeded the provincial chloride guideline.",
};

const lookup = createDrainLookup(drains as number[], watersheds as Watershed[]);

export function nearby(lat: number, lng: number): NearbyResponse {
  const found = lookup(lat, lng);
  const note = found.creek ? (CHLORIDE_NOTES[found.creek] ?? null) : null;
  // The strip along the shore is in no creek's watershed: it drains straight to the lake.
  const creekName = found.creek ?? (found.drainsToLake ? "Lake Ontario shoreline" : null);
  return {
    catchBasin: found.drain
      ? { lat: found.drain.lat, lng: found.drain.lon, distanceM: found.drain.distanceM }
      : null,
    creek: creekName
      ? { name: creekName, chlorideNote: note, source: note ? CHLORIDE_SOURCE : null }
      : null,
  };
}
