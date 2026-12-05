"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { NearbyResponse } from "@/lib/types";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, Screen, StepHeader, TYPE } from "./screen";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0 rounded-none" />,
});

type Point = { lat: number; lng: number };

// The example point from docs/idea.md, for when location is off (e.g. at the fair).
const SAMPLE: Point = { lat: 43.45, lng: -79.68 };

type State =
  | { kind: "ask" }
  | { kind: "locating" }
  | { kind: "no_location"; reason: string }
  | { kind: "loading"; you: Point; sample: boolean }
  | { kind: "ready"; you: Point; sample: boolean; nearby: NearbyResponse }
  | { kind: "error"; you: Point; sample: boolean };

// Screen 4: Map (DESIGN.md, Screens).
export function MapScreen() {
  // Location is asked for only when the user taps "Use my location" (DESIGN.md, Map).
  const [state, setState] = useState<State>({ kind: "ask" });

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

  if (state.kind === "ask" || state.kind === "locating" || state.kind === "no_location") {
    return (
      <Screen
        back="/result"
        step={{ n: 3, label: "Map" }}
        actions={
          <>
            <Button className={PRIMARY_BUTTON} onClick={locate} disabled={state.kind === "locating"}>
              {state.kind === "no_location" ? "Try again" : state.kind === "locating" ? "Finding you…" : "Use my location"}
            </Button>
            <Button variant="link" className={SECONDARY_BUTTON} onClick={() => lookUp(SAMPLE, true)}>
              Use a sample spot in Oakville
            </Button>
          </>
        }
      >
        <h1 className={TYPE.title}>Where does it wash to?</h1>
        <p className={cn(TYPE.body, "text-muted-foreground")}>
          {state.kind === "no_location" && <strong className="text-foreground">{state.reason} </strong>}
          We use your location once to find the nearest storm drain and your
          creek&apos;s watershed. We don&apos;t store it.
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
          className="glass absolute top-[max(16px,env(safe-area-inset-top))] left-4 z-[1000] flex h-12 items-center rounded-md px-4 text-base font-bold text-primary"
        >
          Back
        </Link>
      </div>

      <section className="glass relative z-[1000] -mt-3 flex flex-col gap-4 rounded-t-[10px] rounded-b-none border-x-0 border-b-0 px-5 pt-2.5 pb-[max(24px,env(safe-area-inset-bottom))]">
        <span className="mx-auto h-[5px] w-9 rounded-full bg-foreground/25" aria-hidden />
        <StepHeader step={3} label="Map" />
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
            {nearby.catchBasin ? (
              <p className="flex items-center gap-2">
                <span className="size-3 rounded-[2px] bg-primary" aria-hidden />
                <span className="text-[28px] leading-8 font-bold text-primary tabular-nums">
                  {Math.round(nearby.catchBasin.distanceM)} m
                </span>
                <span className="text-base leading-[22px] text-muted-foreground">to the nearest storm drain</span>
              </p>
            ) : (
              <p className={TYPE.body}>No Town storm drain within 300 m.</p>
            )}
            {nearby.creek?.chlorideNote && (
              <div className="flex flex-col gap-1">
                <p className="text-[15px] leading-[22px]">{nearby.creek.chlorideNote}</p>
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
          Data: Town of Oakville, Conservation Halton.{" "}
          <Link href="/sources" className="text-primary underline underline-offset-2">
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
