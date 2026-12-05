import type { NextRequest } from "next/server";
import { nearby } from "@/lib/nearby";

// Nearest in-service catch basin and the creek watershed the point is in.
// Uses data bundled with the app, so it makes no outside calls.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = Number(params.get("lat") ?? NaN);
  const lng = Number(params.get("lng") ?? NaN);

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return Response.json({ error: "lat and lng are required" }, { status: 400 });
  }

  return Response.json(nearby(lat, lng));
}
