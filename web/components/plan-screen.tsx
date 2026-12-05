"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saltProfile } from "@/lib/calibration";
import { stormAmountGrams, short, whole } from "@/lib/impact";
import { cn } from "@/lib/utils";
import { RATE_SOURCE, STORM_RATE_G_PER_M2 } from "@/lib/verdict";
import { getSaltChoice, setSaltChoice } from "./photo-store";
import { SaltPicker } from "./salt-picker";
import { PRIMARY_BUTTON, Screen, TYPE } from "./screen";

/** 1160 g -> "1.2" and "kg", 580 g -> "580" and "g". Tonnes above 1,000 kg. */
function figure(grams: number): string {
  if (grams >= 1_000_000) return short(grams / 1_000_000);
  return grams >= 1000 ? short(grams / 1000) : whole(grams);
}
function unit(grams: number): string {
  if (grams >= 1_000_000) return "tonnes";
  return grams >= 1000 ? "kg" : "g";
}
const amount = (grams: number) => `${figure(grams)} ${unit(grams)}`;

const toMetres = (text: string) => {
  const n = Number(text.replace(",", "."));
  return Number.isFinite(n) && n > 0 && n <= 1000 ? n : 0;
};

// Before you salt: the most a moderate storm needs for an area this size, for the salt in hand.
export function PlanScreen() {
  const lengthId = useId();
  const widthId = useId();
  // The same choice the Photo screen uses, so the user picks their salt once.
  const [saltId, setSaltId] = useState(getSaltChoice);
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");

  function chooseSalt(id: string) {
    setSaltChoice(id);
    setSaltId(id);
  }

  const salt = saltId ? saltProfile(saltId) : null;
  // The 58 g/m2 rate comes from a study of rock salt. Other compounds are spread at other rates.
  const isRockSalt = salt ? salt.rockSaltBenchmark !== false : false;
  const area = toMetres(length) * toMetres(width);
  const storm = stormAmountGrams(area, STORM_RATE_G_PER_M2);
  const listed = salt?.listedRate ? stormAmountGrams(area, salt.listedRate.gramsPerM2) : 0;

  const sources = (
    <p className={cn(TYPE.caption, "text-muted-foreground")}>
      The Town of Oakville&apos;s advice: clear the snow first, and salt only where it&apos;s needed.{" "}
      <a href={RATE_SOURCE} target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">
        LSRCA, Friction and Parking Lots (2020)
      </a>
      . <Link href="/sources" className="text-link underline underline-offset-2">All sources</Link>
    </p>
  );

  return (
    <Screen
      back="/"
      actions={
        <Link href="/photo" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
          Check what I put down
        </Link>
      }
    >
      <h1 className={TYPE.title}>How much should I use?</h1>
      <p className={cn(TYPE.body, "text-muted-foreground")}>
        Pick your salt and enter the size of the area you&apos;re about to salt. We work out the most a moderate
        storm needs.
      </p>

      <SaltPicker value={saltId} onChange={chooseSalt} label="Which salt are you using?" caption="plain" />

      <div className="surface grid grid-cols-2 gap-3 p-4">
        <label htmlFor={lengthId} className="flex flex-col gap-1.5">
          <span className={cn(TYPE.label, "text-muted-foreground")}>Length in metres</span>
          <Input
            id={lengthId}
            inputMode="decimal"
            placeholder="20"
            value={length}
            onChange={(e) => setLength(e.target.value)}
          />
        </label>
        <label htmlFor={widthId} className="flex flex-col gap-1.5">
          <span className={cn(TYPE.label, "text-muted-foreground")}>Width in metres</span>
          <Input
            id={widthId}
            inputMode="decimal"
            placeholder="1.5"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
          />
        </label>
      </div>

      {!salt ? (
        <p className={cn(TYPE.caption, "text-muted-foreground")}>Pick which salt you&apos;re using first.</p>
      ) : !(area > 0) ? (
        <p className={cn(TYPE.caption, "text-muted-foreground")}>
          A typical walkway is about 1.5 m wide. Pace out the length: one long step is about a metre.
        </p>
      ) : isRockSalt ? (
        <section aria-label="The amount" aria-live="polite" className="surface flex flex-col gap-3 p-5 pt-6">
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className={TYPE.figure}>{figure(storm)}</span>
            <span className="text-[22px] leading-7 text-muted-foreground">{unit(storm)} at most</span>
          </p>
          <p className={TYPE.body}>
            That covers {short(area)} m² at {STORM_RATE_G_PER_M2} g per m², the rate an Ontario study suggests for
            rock salt in a moderate winter storm. The same study found that more salt does not make the pavement
            safer.
          </p>
          {listed > 0 && (
            <p className={TYPE.body}>
              For {salt.name}, a retailer&apos;s listed coverage works out to less: about {amount(listed)} for this
              area.
            </p>
          )}
          {sources}
        </section>
      ) : (
        <section aria-label="The amount" aria-live="polite" className="surface flex flex-col gap-3 p-5">
          <p className={TYPE.body}>
            We don&apos;t have a checked rate for this salt. Use the rate printed on its bag.
          </p>
          <p className={TYPE.body}>
            For comparison, rock salt on these {short(area)} m² would be {amount(storm)} at most: {STORM_RATE_G_PER_M2}{" "}
            g per m², the rate an Ontario study suggests for a moderate winter storm. Other salts are spread at
            different rates.
          </p>
          {sources}
        </section>
      )}
    </Screen>
  );
}
