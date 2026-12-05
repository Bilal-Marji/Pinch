import Link from "next/link";
import { REFERENCE } from "@/lib/calibration";
import { SEASON_APPLICATIONS, impactFor, roughly, short } from "@/lib/impact";
import { cn } from "@/lib/utils";
import { STORM_RATE_G_PER_M2 } from "@/lib/verdict";
import type { SaltMeasurement } from "./measure";
import { TYPE } from "./screen";

const SHEET_M2 = REFERENCE.longSideM * REFERENCE.shortSideM;

/** "About 14 g on your sheet": the number to hold up against a kitchen scale. */
export function SheetGrams({ m }: { m: SaltMeasurement }) {
  if (m.gramsOnReference === undefined) return null;
  const storm = STORM_RATE_G_PER_M2 * SHEET_M2;
  return (
    <p className={cn(TYPE.caption, "text-muted-foreground")}>
      About {short(m.gramsOnReference)} g on your sheet. The storm rate would be about {short(storm)} g.
    </p>
  );
}

/** What the amount over the storm rate adds up to: water, then a winter on a parking lot. */
export function ResultEvidence({ m }: { m: SaltMeasurement }) {
  const impact = impactFor(m.gramsPerM2, SHEET_M2, STORM_RATE_G_PER_M2);
  if (impact.overGramsPerM2 <= 0) return null;
  return (
    <section aria-label="What it adds up to" className="surface flex flex-col gap-3 p-5">
      <h2 className={TYPE.label}>What it adds up to</h2>
      <p className={TYPE.body}>
        <strong>Water.</strong> The {short(impact.overGramsOnSheet)} g over the storm rate on this sheet is enough
        to bring about {short(impact.litresOnSheet)} litres of fresh water to Canada&apos;s long-term chloride
        guideline.
      </p>
      <p className={TYPE.body}>
        <strong>Cost.</strong> On a one-hectare parking lot salted {SEASON_APPLICATIONS}{" "}
        times a winter, this rate uses about {short(impact.seasonExtraTonnes)} tonnes more than the storm rate:
        about ${roughly(impact.seasonCostLow)} to ${roughly(impact.seasonCostHigh)} of salt.
      </p>
      <p className={cn(TYPE.caption, "text-muted-foreground")}>
        Our arithmetic, from sourced numbers.{" "}
        <Link href="/sources" className="text-link underline underline-offset-2">
          See the sources and how accurate this is
        </Link>
        .
      </p>
    </section>
  );
}
