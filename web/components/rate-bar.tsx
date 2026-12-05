import { FAR_TOO_MUCH_G_PER_M2, STORM_RATE_G_PER_M2 } from "@/lib/verdict";

// The bar runs from 0 to this, so 90 sits about two thirds along and very
// high amounts still show (pinned at the right end).
const MAX = 135;
const pct = (g: number) => `${(Math.min(Math.max(g, 0), MAX) / MAX) * 100}%`;

/**
 * Where the user's number sits against the 58 and 90 g/m² marks
 * (DESIGN.md, Screens > Result).
 */
export function RateBar({ gramsPerM2 }: { gramsPerM2: number }) {
  const storm = pct(STORM_RATE_G_PER_M2);
  const far = pct(FAR_TOO_MUCH_G_PER_M2);
  return (
    <div
      role="img"
      aria-label={`${Math.round(gramsPerM2)} g per square metre, against marks at ${STORM_RATE_G_PER_M2} (storm rate) and ${FAR_TOO_MUCH_G_PER_M2}.`}
      className="flex flex-col gap-2"
    >
      <div className="relative h-4 overflow-hidden rounded-full bg-muted">
        <div className="absolute inset-y-0 left-0 bg-primary/25" style={{ width: storm }} />
        <div className="absolute inset-y-0 bg-amber/40" style={{ left: storm, width: `calc(${far} - ${storm})` }} />
        <div className="absolute inset-y-0 right-0 bg-destructive/25" style={{ left: far }} />
      </div>
      <div className="relative h-5">
        {/* The user's number */}
        <span
          className="absolute -top-8 h-7 w-1 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-background"
          style={{ left: pct(gramsPerM2) }}
        />
        <span className="absolute -translate-x-1/2 text-sm leading-5 text-muted-foreground" style={{ left: storm }}>
          {STORM_RATE_G_PER_M2} storm rate
        </span>
        <span className="absolute -translate-x-1/2 text-sm leading-5 text-muted-foreground" style={{ left: far }}>
          {FAR_TOO_MUCH_G_PER_M2}
        </span>
      </div>
    </div>
  );
}
