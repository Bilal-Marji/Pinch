"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { CheckRequest, CheckResponse, Verdict } from "@/lib/types";
import { RATE_SOURCE, reductionPctFor, verdictFor } from "@/lib/verdict";
import { CountUp } from "./count-up";
import { DEMO, measurePhoto, type SaltMeasurement } from "./measure";
import { getCapturedPhoto } from "./photo-store";
import { RateBar } from "./rate-bar";
import { reducePhoto } from "./reduce-photo";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, Screen, TYPE } from "./screen";
import { VerdictBadge } from "./verdict-badge";

type State =
  | { kind: "measuring" }
  | { kind: "no_photo" }
  | { kind: "no_salt" }
  | { kind: "result"; m: SaltMeasurement; verdict: Exclude<Verdict, "no_salt">; message: string | null }
  | { kind: "unusable"; problem: string }
  | { kind: "error"; m: SaltMeasurement; verdict: Exclude<Verdict, "no_salt"> };

const isVerdict = (v: string | null): v is Verdict => !!v && v in DEMO;

/** Same wording as the /api/check example, for demo mode only (no photo to check). */
function demoMessage(m: SaltMeasurement) {
  const g = Math.round(m.gramsPerM2);
  const r = reductionPctFor(m.gramsPerM2);
  return r > 0
    ? `About ${g} g per square metre. That is over the 58 g the Ontario study suggests for a moderate storm, so you could use about ${r}% less next time.`
    : `About ${g} g per square metre. That is within the 58 g the Ontario study suggests for a moderate storm.`;
}

// Screen 3: Result (DESIGN.md, Screens).
export function ResultScreen() {
  const params = useSearchParams();
  const demo = params.get("demo");
  const [state, setState] = useState<State>({ kind: "measuring" });

  useEffect(() => {
    let cancelled = false;
    const set = (s: State) => !cancelled && setState(s);

    async function run() {
      const photo = getCapturedPhoto();
      if (!photo && !isVerdict(demo)) return set({ kind: "no_photo" });

      let m: SaltMeasurement;
      try {
        m = photo ? await measurePhoto(photo) : DEMO[demo as Verdict];
      } catch (error) {
        // Crossed corners or an unreadable photo: show why, with Retake.
        return set({
          kind: "unusable",
          problem: error instanceof Error ? error.message : "We couldn't measure this photo.",
        });
      }
      const verdict = verdictFor(m.gramsPerM2, m.coverage);
      if (verdict === "no_salt") return set({ kind: "no_salt" });

      set({ kind: "result", m, verdict, message: null });
      if (!photo) return set({ kind: "result", m, verdict, message: demoMessage(m) });

      try {
        const body: CheckRequest = {
          image: await reducePhoto(photo.file),
          gramsPerM2: m.gramsPerM2,
          coverage: m.coverage,
          verdict,
          reductionPct: reductionPctFor(m.gramsPerM2),
        };
        const res = await fetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`check failed: ${res.status}`);
        const check = (await res.json()) as CheckResponse;
        if (!check.usable) return set({ kind: "unusable", problem: check.problem ?? "We couldn't use this photo." });
        set({ kind: "result", m, verdict, message: check.message });
      } catch {
        set({ kind: "error", m, verdict });
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [demo]);

  const retake = (
    <Link href="/photo" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
      Retake photo
    </Link>
  );

  if (state.kind === "measuring") {
    return (
      <Screen>
        <p className={TYPE.body} role="status">
          Measuring the salt in the square…
        </p>
      </Screen>
    );
  }

  if (state.kind === "no_photo") {
    return (
      <Screen back="/" actions={<Link href="/photo" className={cn(buttonVariants(), PRIMARY_BUTTON)}>Take a photo</Link>}>
        <h1 className={TYPE.title}>No photo yet</h1>
        <p className={TYPE.body}>Take a photo of the salted pavement first.</p>
      </Screen>
    );
  }

  if (state.kind === "no_salt") {
    return (
      <Screen back="/photo" actions={retake}>
        <VerdictBadge verdict="no_salt" className="self-start" />
        <p className={TYPE.body}>
          We couldn&apos;t find salt in the square. Check the whole square is in
          the photo and the pavement is dark and dry.
        </p>
      </Screen>
    );
  }

  if (state.kind === "unusable") {
    return (
      <Screen back="/photo" actions={retake}>
        <Alert className="border-2 border-destructive">
          <AlertTitle className={TYPE.label}>We can&apos;t use this photo</AlertTitle>
          <AlertDescription className={TYPE.body}>{state.problem}</AlertDescription>
        </Alert>
      </Screen>
    );
  }

  const { m, verdict } = state;
  return (
    <Screen
      back="/photo"
      actions={
        <>
          <Link href="/map" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
            See where it goes
          </Link>
          <Link href="/photo" className={cn(buttonVariants({ variant: "link" }), SECONDARY_BUTTON)}>
            Check again
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-1">
        <p className="flex items-baseline gap-2">
          <CountUp to={m.gramsPerM2} className={TYPE.figure} />
          <span className={TYPE.heading}>g per m²</span>
        </p>
        <h1 className="sr-only">
          About {Math.round(m.gramsPerM2)} g of salt per square metre
        </h1>
      </div>

      <VerdictBadge
        verdict={verdict}
        className="animate-in fade-in self-start delay-[850ms] duration-150 fill-mode-both motion-reduce:animate-none"
      />

      <div className="pt-6">
        <RateBar gramsPerM2={m.gramsPerM2} />
      </div>

      {state.kind === "error" ? (
        <p className={cn(TYPE.body, "text-muted-foreground")}>
          We couldn&apos;t check the photo just now. The number above is still
          our measurement.
        </p>
      ) : state.message ? (
        <p className={TYPE.body} aria-live="polite">
          {state.message}
        </p>
      ) : (
        <div className="flex flex-col gap-2" aria-label="Checking the photo">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>
      )}

      <p className={cn(TYPE.caption, "text-muted-foreground")}>
        Rate:{" "}
        <a href={RATE_SOURCE} target="_blank" rel="noreferrer" className="text-primary underline">
          LSRCA, Friction and Parking Lots (2020)
        </a>
        . <Link href="/sources" className="text-primary underline">All sources</Link>
      </p>
    </Screen>
  );
}
