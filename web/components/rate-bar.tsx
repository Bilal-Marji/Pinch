import { FAR_TOO_MUCH_G_PER_M2, STORM_RATE_G_PER_M2 } from "@/lib/verdict";

// The bar runs from 0 to this, so 90 sits about two thirds along and very
// high amounts still show (pinned at the right end).
const MAX = 135;
const pct = (g: number) => `${(Math.min(Math.max(g, 0), MAX) / MAX) * 100}%`;

/**
 * Where the user's number sits against the 58 and 90 g/m² marks
 * (DESIGN.md, Screens > Result). Exposed to screen readers as a meter.
 */
export function RateBar({ gramsPerM2 }: { gramsPerM2: number }) {
  const g = Math.round(gramsPerM2);
  const storm = pct(STORM_RATE_G_PER_M2);
  const far = pct(FAR_TOO_MUCH_G_PER_M2);
  return (
    <div className="flex flex-col gap-2.5">
      <p className="label-mono text-muted-foreground">g per m² / {STORM_RATE_G_PER_M2} is the storm rate</p>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={Math.min(g, MAX)}
        aria-valuetext={`${g} g per square metre. The storm rate is ${STORM_RATE_G_PER_M2}, and ${FAR_TOO_MUCH_G_PER_M2} is far too much.`}
        aria-label="Salt compared with the storm rate"
        className="relative"
      >
        <div className="relative h-3.5 overflow-hidden rounded-[3px] bg-foreground/8">
          <div className="absolute inset-y-0 left-0 bg-creek-mid/45" style={{ width: storm }} />
          <div className="absolute inset-y-0 bg-amber/70" style={{ left: storm, width: `calc(${far} - ${storm})` }} />
          <div className="absolute inset-y-0 right-0 bg-destructive/45" style={{ left: far }} />
        </div>
        {/* The user's number */}
        <span
          className="absolute -top-[7px] h-7 w-1.5 -translate-x-1/2 rounded-[2px] bg-foreground ring-[1.5px] ring-white"
          style={{ left: pct(gramsPerM2) }}
        />
      </div>
      <div className="relative h-4" aria-hidden>
        <span className="label-mono absolute -translate-x-1/2 text-muted-foreground" style={{ left: storm }}>
          {STORM_RATE_G_PER_M2}
        </span>
        <span className="label-mono absolute -translate-x-1/2 text-muted-foreground" style={{ left: far }}>
          {FAR_TOO_MUCH_G_PER_M2}
        </span>
      </div>
    </div>
  );
}
