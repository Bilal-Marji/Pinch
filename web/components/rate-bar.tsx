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
    <div className="flex flex-col gap-2">
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={Math.min(g, MAX)}
        aria-valuetext={`${g} g per square metre. The storm rate is ${STORM_RATE_G_PER_M2}; a typical parking lot uses ${FAR_TOO_MUCH_G_PER_M2}.`}
        aria-label="Salt compared with the storm rate"
        className="relative"
      >
        <div className="relative h-3 overflow-hidden rounded-full bg-foreground/8">
          <div className="absolute inset-y-0 left-0 bg-cta/40" style={{ width: storm }} />
          <div className="absolute inset-y-0 bg-amber/75" style={{ left: storm, width: `calc(${far} - ${storm})` }} />
          <div className="absolute inset-y-0 right-0 bg-[#B42318]/45" style={{ left: far }} />
        </div>
        {/* The user's number */}
        <span
          className="absolute -top-[7px] h-[26px] w-1.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-background"
          style={{ left: pct(gramsPerM2) }}
        />
      </div>
      <div className="relative h-5 text-[13px] leading-5 text-muted-foreground" aria-hidden>
        {/* "Storm rate 58" ends at its mark; "Typical lot 90" starts at its mark, so they never overlap. */}
        <span className="absolute -translate-x-full pr-1 whitespace-nowrap" style={{ left: storm }}>
          Storm rate {STORM_RATE_G_PER_M2}
        </span>
        <span className="absolute pl-1 whitespace-nowrap" style={{ left: far }}>
          Typical lot {FAR_TOO_MUCH_G_PER_M2}
        </span>
      </div>
    </div>
  );
}
