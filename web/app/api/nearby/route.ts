import type { NextRequest } from "next/server";
import type { NearbyResponse } from "@/lib/types";

// Stub: returns the example from docs/idea.md so the UI can be built now.
// Moeen replaces this with Town of Oakville open data queries.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = Number(params.get("lat") ?? NaN);
  const lng = Number(params.get("lng") ?? NaN);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return Response.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const response: NearbyResponse = {
    catchBasin: { id: "CB-12345", lat: 43.4501, lng: -79.6803, distanceM: 38 },
    creek: {
      name: "Sixteen Mile Creek",
      lat: 43.452,
      lng: -79.69,
      distanceM: 410,
      chlorideNote:
        "Conservation Halton lists Sixteen Mile Creek at Speers Rd as over the chloride guideline.",
      source:
        "https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf",
    },
  };
  return Response.json(response);
}
