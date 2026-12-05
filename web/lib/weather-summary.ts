import type { WeatherResponse } from "./types";

/** Hourly forecast values, in the shape Open-Meteo returns them. */
export type Hourly = {
  temperature_2m: number[];
  rain: number[];
  showers: number[];
  snowfall: number[];
  weather_code: number[];
};

// WMO weather codes for freezing drizzle (56, 57) and freezing rain (66, 67).
const FREEZING_CODES = new Set([56, 57, 66, 67]);
// Town of Oakville, snow clearing page: "Salt is less effective at temperatures below -10C."
const COLD_LIMIT_C = -10;
export const COLD_SOURCE = "https://www.oakville.ca/transportation-roads/roads-sidewalks/snow-clearing/";
export const FORECAST_SOURCE = { name: "Open-Meteo", href: "https://open-meteo.com/" };

const sum = (xs: number[]) => xs.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
const oneDecimal = (n: number) => Math.round(n * 10) / 10;
const degrees = (n: number) => `${Math.round(n)}°C`;

/**
 * Turns the next hours of forecast into one plain sentence: is ice or snow coming? Context
 * only: it never changes the 58 and 90 marks or suggests a different amount of salt.
 */
export function summarizeForecast(hourly: Hourly): WeatherResponse {
  const temps = hourly.temperature_2m.filter(Number.isFinite);
  const hours = hourly.temperature_2m.length;
  const minTempC = temps.length ? Math.min(...temps) : NaN;
  const maxTempC = temps.length ? Math.max(...temps) : NaN;
  const snowCm = oneDecimal(sum(hourly.snowfall));
  const rainMm = oneDecimal(sum(hourly.rain) + sum(hourly.showers));
  const freezingRain = hourly.weather_code.some((c) => FREEZING_CODES.has(c));
  const freezing = minTempC <= 0;

  let summary: string;
  if (freezingRain) {
    summary = `Freezing rain is forecast, so ice is likely.`;
  } else if (snowCm >= 0.1) {
    summary = `About ${snowCm} cm of snow is forecast.`;
  } else if (rainMm >= 0.2 && freezing) {
    summary = `Rain is forecast and it drops to ${degrees(minTempC)}, so ice may form.`;
  } else if (rainMm >= 0.2) {
    summary = `Rain but no freezing is forecast, so salt put down now may wash away before it's needed.`;
  } else if (freezing) {
    summary = `No snow or rain is forecast, with a low of ${degrees(minTempC)}. Salt only helps where there's already ice or frost.`;
  } else {
    summary = `No snow, rain or freezing is forecast, so this salt may not be needed yet.`;
  }

  const coldNote =
    minTempC < COLD_LIMIT_C
      ? `It drops to ${degrees(minTempC)}. The Town of Oakville says salt is less effective below -10°C.`
      : null;

  return { hours, minTempC, maxTempC, snowCm, rainMm, freezingRain, summary, coldNote, source: FORECAST_SOURCE };
}
