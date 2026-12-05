"use client";

import { CloudSnow } from "lucide-react";
import { useEffect, useState } from "react";
import type { WeatherResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

// The Result screen has no location yet, so the forecast is for Oakville (Iroquois Ridge HS).
const OAKVILLE = { lat: 43.48, lng: -79.7 };

/** One line of forecast under the advice. Shows nothing if the forecast isn't available. */
export function WeatherLine() {
  const [weather, setWeather] = useState<WeatherResponse | null>(null);

  useEffect(() => {
    let off = false;
    fetch(`/api/weather?lat=${OAKVILLE.lat}&lng=${OAKVILLE.lng}`)
      .then((res) => (res.ok ? (res.json() as Promise<WeatherResponse>) : null))
      .then((w) => !off && setWeather(w))
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  if (!weather) return null;
  return (
    <>
      <div className="h-px bg-border" />
      <div className="flex items-start gap-2.5">
        <CloudSnow className="mt-[3px] size-5 shrink-0 text-link" aria-hidden />
        <p className={TYPE.body}>
          <span className="text-muted-foreground">Next {weather.hours} hours in Oakville: </span>
          {weather.summary}
          {weather.coldNote && ` ${weather.coldNote}`}
          <span className={cn(TYPE.caption, "block text-muted-foreground")}>
            Forecast:{" "}
            <a href={weather.source.href} target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">
              {weather.source.name}
            </a>
          </span>
        </p>
      </div>
    </>
  );
}
