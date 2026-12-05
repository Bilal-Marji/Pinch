"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { NearbyResponse } from "@/lib/types";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, Screen, TYPE } from "./screen";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0 rounded-none" />,
});

type Point = { lat: number; lng: number };

// The example point from docs/idea.md, for when location is off (e.g. at the fair).
const SAMPLE: Point = { lat: 43.45, lng: -79.68 };

type State =
  | { kind: "locating" }
  | { kind: "no_location"; reason: string }
  | { kind: "loading"; you: Point; sample: boolean }
  | { kind: "ready"; you: Point; sample: boolean; nearby: NearbyResponse }
  | { kind: "error"; you: Point; sample: boolean };

// Screen 4: Map (DESIGN.md, Screens).
export function MapScreen() {
  const [state, setState] = useState<State>({ kind: "locating" });

  const lookUp = useCallback(async (you: Point, sample: boolean) => {
    setState({ kind: "loading", you, sample });
    try {
      const res = await fetch(`/api/nearby?lat=${you.lat}&lng=${you.lng}`);
      if (!res.ok) throw new Error(`nearby failed: ${res.status}`);
      setState({ kind: "ready", you, sample, nearby: (await res.json()) as NearbyResponse });
    } catch {
      setState({ kind: "error", you, sample });
    }
  }, []);

  const locate = useCallback(() => {
    setState({ kind: "locating" });
    if (!("geolocation" in navigator)) {
      setState({ kind: "no_location", reason: "This browser can't share your location." });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => lookUp({ lat: pos.coords.latitude, lng: pos.coords.longitude }, false),
      (err) =>
        setState({
          kind: "no_location",
          reason:
            err.code === err.PERMISSION_DENIED
              ? "Location is turned off for this site."
              : "We couldn't find your location.",
        }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [lookUp]);

  useEffect(() => {
    // Ask for location once when the screen opens; state updates happen in callbacks.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    locate();
  }, [locate]);

  if (state.kind === "locating") {
    return (
      <Screen back="/result">
        <h1 className={TYPE.title}>Where it goes</h1>
        <p className={TYPE.body} role="status">
          Finding your location…
        </p>
      </Screen>
    );
  }

  if (state.kind === "no_location") {
    return (
      <Screen
        back="/result"
        actions={
          <>
            <Button className={PRIMARY_BUTTON} onClick={locate}>
              Try again
            </Button>
            <Button variant="link" className={SECONDARY_BUTTON} onClick={() => lookUp(SAMPLE, true)}>
              Use a sample spot in Oakville
            </Button>
          </>
        }
      >
        <h1 className={TYPE.title}>Where it goes</h1>
        <p className={TYPE.body}>
          {state.reason} We use your location only to find the nearest storm
          drain and your creek&apos;s watershed. We don&apos;t store it.
        </p>
      </Screen>
    );
  }

  const nearby = state.kind === "ready" ? state.nearby : null;

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="relative min-h-[45dvh] flex-1">
        <LeafletMap you={state.you} basin={nearby?.catchBasin ?? null} />
        <Link
          href="/result"
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "absolute top-4 left-4 z-[1000] h-12 px-4 text-base font-bold shadow-[0_2px_8px_rgb(31_35_40/0.18)]",
          )}
        >
          Back
        </Link>
      </div>

      <section className="flex flex-col gap-4 rounded-t-lg border-t border-border bg-card px-5 pt-6 pb-[max(24px,env(safe-area-inset-bottom))]">
        {state.sample && (
          <p className={cn(TYPE.caption, "text-muted-foreground")}>
            Showing a sample spot in Oakville, not your location.
          </p>
        )}

        {state.kind === "loading" && (
          <div className="flex flex-col gap-3" aria-label="Loading">
            <Skeleton className="h-7 w-4/5" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        )}

        {state.kind === "error" && (
          <p className={TYPE.body}>
            We couldn&apos;t look up this spot just now.{" "}
            <button type="button" className="font-bold text-primary underline" onClick={() => lookUp(state.you, state.sample)}>
              Try again
            </button>
          </p>
        )}

        {nearby && (
          <>
            <h1 className={TYPE.heading}>
              {nearby.creek
                ? `This spot is in the ${nearby.creek.name} watershed.`
                : "This spot is outside the watershed areas we have."}
            </h1>
            <p className={TYPE.body}>
              {nearby.catchBasin
                ? `Nearest storm drain: ${Math.round(nearby.catchBasin.distanceM)} m`
                : "No Town storm drain within 300 m."}
            </p>
            {nearby.creek?.chlorideNote && (
              <div className="flex flex-col gap-1">
                <p className={TYPE.body}>{nearby.creek.chlorideNote}</p>
                {nearby.creek.source && (
                  <a href={nearby.creek.source} target="_blank" rel="noreferrer" className={cn(TYPE.caption, "text-primary underline")}>
                    Conservation Halton, Watershed-Based Resource Management Strategy
                  </a>
                )}
              </div>
            )}
          </>
        )}

        <p className={cn(TYPE.caption, "text-muted-foreground")}>
          Map data: Town of Oakville open data and Conservation Halton, ©
          OpenStreetMap contributors.{" "}
          <Link href="/sources" className="text-primary underline">
            All sources
          </Link>
        </p>
        <Link href="/" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
          Done
        </Link>
      </section>
    </main>
  );
}
