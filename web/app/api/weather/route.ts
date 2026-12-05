import type { NextRequest } from "next/server";
import { getWeather } from "@/lib/weather";

// The next 12 hours of forecast for a spot, as context on the Result screen.
// Rounded to about 1 km so nearby requests share one cached forecast.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = Number(params.get("lat") ?? NaN);
  const lng = Number(params.get("lng") ?? NaN);

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return Response.json({ error: "lat and lng are required" }, { status: 400 });
  }

  try {
    const weather = await getWeather(Math.round(lat * 100) / 100, Math.round(lng * 100) / 100);
    return Response.json(weather);
  } catch (error) {
    console.error("Weather skipped:", error instanceof Error ? error.message : error);
    return Response.json({ error: "The forecast isn't available right now" }, { status: 502 });
  }
}
