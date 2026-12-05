"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CheckRequest, CheckResponse, Verdict } from "@/lib/types";
import { RATE_SOURCE, reductionPctFor, verdictFor } from "@/lib/verdict";
import { CountUp } from "./count-up";
import { DEMO, measurePhoto, type SaltMeasurement } from "./measure";
import { clearCapturedPhoto, getCapturedPhoto } from "./photo-store";
import { RateBar } from "./rate-bar";
import { reducePhoto } from "./reduce-photo";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, Screen, TYPE } from "./screen";
import { ResultEvidence, SheetGrams } from "./result-evidence";
import { VerdictBadge } from "./verdict-badge";
import { WeatherLine } from "./weather-line";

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
  const r = reductionPctFor(m.gramsPerM2);
  return r > 0
    ? `That is more than the 58 g a moderate storm needs. Next time, use about ${r}% less.`
    : `That is within the 58 g a moderate storm needs.`;
}

// Screen 3: Result (DESIGN.md, Screens).
export function ResultScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const demo = params.get("demo");
  const [state, setState] = useState<State>({ kind: "measuring" });
  const [photoTaken, setPhotoTaken] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const set = (s: State) => !cancelled && setState(s);

    async function run() {
      // This screen's state survives navigation (cacheComponents), so clear the last result first.
      set({ kind: "measuring" });
      // A demo link always shows the sample, even if a photo was taken earlier.
      const photo = isVerdict(demo) ? null : getCapturedPhoto();
      if (!photo && !isVerdict(demo)) return set({ kind: "no_photo" });
      if (!cancelled) setPhotoTaken(!!photo);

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

  // Retake always starts from a fresh photo, never the one that failed.
  const freshPhoto = () => {
    clearCapturedPhoto();
    router.push("/photo");
  };
  const retake = (
    <Button className={PRIMARY_BUTTON} onClick={freshPhoto}>
      Retake photo
    </Button>
  );

  if (state.kind === "measuring") {
    return (
      <Screen step={{ n: 2, label: "Result" }}>
        <div className="flex flex-col gap-5" role="status" aria-label="Measuring the salt in the square">
          <div className="shimmer h-[96px] w-[180px] rounded-[18px]" />
          <div className="shimmer h-10 w-[130px] rounded-[12px]" />
          <div className="surface flex flex-col gap-3 p-5">
            <div className="shimmer h-3 w-full rounded-full" />
            <div className="shimmer h-4 w-2/3 rounded-full" />
            <div className="shimmer h-5 w-full rounded-full" />
            <div className="shimmer h-5 w-4/5 rounded-full" />
          </div>
          <p className={cn(TYPE.body, "text-muted-foreground")}>Measuring the salt in the square…</p>
        </div>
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
      <Screen back="/photo" step={{ n: 2, label: "Result" }} actions={retake}>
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
      <Screen back="/photo" step={{ n: 2, label: "Result" }} actions={retake}>
        <Alert className="surface border-destructive/60!">
          <AlertTitle className={cn(TYPE.label, "font-bold")}>We can&apos;t use this photo</AlertTitle>
          <AlertDescription className={TYPE.body}>{state.problem}</AlertDescription>
        </Alert>
      </Screen>
    );
  }

  const { m, verdict } = state;
  const hasRange = m.lowGramsPerM2 !== undefined && m.highGramsPerM2 !== undefined;
  return (
    <Screen
      back="/photo"
      step={{ n: 2, label: "Result" }}
      actions={
        <>
          <Link href="/map" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
            See where it goes
          </Link>
          <Button variant="link" className={SECONDARY_BUTTON} onClick={freshPhoto}>
            Check again
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <h1 className="sr-only">
          About {Math.round(m.gramsPerM2)} g of salt per square metre
        </h1>
        <p className="flex items-baseline gap-2.5" aria-hidden>
          <CountUp to={m.gramsPerM2} className={TYPE.figure} />
          <span className="text-[22px] leading-7 text-muted-foreground">g per m²</span>
        </p>
        {/* One quiet line: which salt, and how sure we are. */}
        {(hasRange || m.saltName) && (
          <p className={cn(TYPE.caption, "text-muted-foreground")}>
            {m.saltName}
            {m.saltName && hasRange && " · "}
            {hasRange &&
              `likely ${Math.round(m.lowGramsPerM2!)} to ${Math.round(m.highGramsPerM2!)} g per m²${m.borderline ? ", a close call" : ""}`}
          </p>
        )}
        <SheetGrams m={m} />
        {!photoTaken && (
          <p className={cn(TYPE.caption, "text-muted-foreground")}>Sample result, not from your photo.</p>
        )}
        {m.saltName && m.calibrated === false && (
          <p className={cn(TYPE.caption, "flex items-start gap-1.5 text-amber-text")}>
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            Estimate only: this salt hasn&apos;t had its own tray test yet, so the real amount could be quite different.
          </p>
        )}
        {m.rockSaltBenchmark === false && (
          <p className={cn(TYPE.caption, "text-muted-foreground")}>
            The 58 and 90 marks come from a study of rock salt. Rates for this salt are different, so treat the
            verdict as a rough guide.
          </p>
        )}
      </div>

      <VerdictBadge
        verdict={verdict}
        className="animate-in fade-in self-start duration-300 motion-reduce:animate-none"
      />

      <section aria-label="What this means" className="surface flex flex-col gap-3 p-5">
        <RateBar gramsPerM2={m.gramsPerM2} />
        <div className="h-px bg-border" />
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
            <div className="shimmer h-5 w-full rounded-full" />
            <div className="shimmer h-5 w-4/5 rounded-full" />
          </div>
        )}
        {/* Live forecast (Bilal's /api/weather). Renders nothing if the call fails. */}
        <WeatherLine />
        {m.notes && m.notes.length > 0 && (
          <ul className={cn(TYPE.caption, "list-disc pl-5 text-muted-foreground")}>
            {m.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </section>

      <ResultEvidence m={m} />

      {m.overlayImage && (
        <section aria-label="What we counted" className="surface flex flex-col gap-2.5 p-3 pb-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- made on the device from the user's photo */}
          <img
            src={m.overlayImage}
            alt="Your square seen from straight above, with the salt we counted marked in red"
            className="max-h-64 w-full rounded-[12px] bg-black object-contain"
          />
          <p className={cn(TYPE.caption, "px-1 text-muted-foreground")}>
            Red marks every grain we counted in your square.
          </p>
        </section>
      )}

      <p className={cn(TYPE.caption, "text-muted-foreground")}>
        Source:{" "}
        <a href={RATE_SOURCE} target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">
          LSRCA, Friction and Parking Lots (2020)
        </a>
        . <Link href="/sources" className="text-link underline underline-offset-2">All sources</Link>
      </p>
    </Screen>
  );
}
