import "server-only";
import { cacheLife } from "next/cache";
import type { WeatherResponse } from "./types";
import { summarizeForecast, type Hourly } from "./weather-summary";

const HOURS = 12;

/**
 * The next 12 hours of forecast for a spot, from Open-Meteo (free, no key).
 * Cached for 15 minutes per spot, so every Result screen doesn't call the forecast service.
 * Throws when the forecast can't be fetched; the route turns that into an error response.
 */
export async function getWeather(lat: number, lng: number): Promise<WeatherResponse> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", lat.toFixed(2));
  url.searchParams.set("longitude", lng.toFixed(2));
  url.searchParams.set("hourly", "temperature_2m,rain,showers,snowfall,weather_code");
  url.searchParams.set("forecast_hours", String(HOURS));
  url.searchParams.set("timezone", "America/Toronto");

  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`forecast failed: ${res.status}`);
  const data = (await res.json()) as { hourly?: Hourly };
  if (!data.hourly?.temperature_2m?.length) throw new Error("forecast had no hourly data");
  return summarizeForecast(data.hourly);
}
