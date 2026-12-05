"use client";

import { CloudSnow } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

// The Result screen runs before we ask for location, so the forecast is for Oakville.
const OAKVILLE = { lat: 43.4675, lng: -79.6877 };

/**
 * The fields this line reads from `GET /api/weather` (Bilal's route, docs/idea.md "Live weather").
 * Only these are used, so the route can return more. If the route's shape ends up different,
 * change this type and `read` below; nothing else on Result depends on it.
 */
type WeatherLineData = { sentence: string; source: string; sourceUrl?: string };

function read(json: unknown): WeatherLineData | null {
  if (!json || typeof json !== "object") return null;
  const { sentence, source, sourceUrl } = json as Record<string, unknown>;
  if (typeof sentence !== "string" || !sentence.trim() || typeof source !== "string") return null;
  return { sentence, source, sourceUrl: typeof sourceUrl === "string" ? sourceUrl : undefined };
}

/**
 * One line of forecast under the advice: context only, never changes the 58 and 90 marks.
 * Shows nothing while loading, and nothing at all if the call fails or the route isn't there yet.
 */
export function WeatherLine() {
  const [data, setData] = useState<WeatherLineData | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/weather?lat=${OAKVILLE.lat}&lng=${OAKVILLE.lng}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => setData(read(json)))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (!data) return null;
  return (
    <p className={cn(TYPE.caption, "flex items-start gap-1.5 text-muted-foreground")} aria-live="polite">
      <CloudSnow className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        {data.sentence}{" "}
        {data.sourceUrl ? (
          <a href={data.sourceUrl} target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">
            {data.source}
          </a>
        ) : (
          data.source
        )}
      </span>
    </p>
  );
}
