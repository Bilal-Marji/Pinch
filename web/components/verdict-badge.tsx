import { Check, CircleDashed, OctagonAlert, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Verdict } from "@/lib/types";

// DESIGN.md, Verdicts. Colour is never the only signal: always an icon and a word.
export const VERDICTS: Record<
  Verdict,
  { label: string; icon: typeof Check; className: string }
> = {
  no_salt: {
    label: "No salt found",
    icon: CircleDashed,
    className: "bg-card/70 text-foreground border-muted-foreground/60",
  },
  within_rate: {
    label: "Within the storm rate",
    icon: Check,
    className: "bg-cta text-white",
  },
  too_much: {
    label: "Too much",
    icon: TriangleAlert,
    className: "bg-amber text-[#16222E]",
  },
  far_too_much: {
    label: "Far too much",
    icon: OctagonAlert,
    className: "bg-[#B42318] text-white",
  },
};

export function VerdictBadge({ verdict, className }: { verdict: Verdict; className?: string }) {
  const v = VERDICTS[verdict];
  const Icon = v.icon;
  return (
    <Badge
      className={cn(
        "h-10 gap-2 rounded-[12px] border border-transparent px-3.5 text-base leading-[22px] font-bold [&>svg]:size-5!",
        v.className,
        className,
      )}
    >
      <Icon aria-hidden />
      {v.label}
    </Badge>
  );
}
