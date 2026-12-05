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
    className: "bg-card text-foreground border-input",
  },
  within_rate: {
    label: "Within the storm rate",
    icon: Check,
    className: "bg-primary text-primary-foreground",
  },
  too_much: {
    label: "Too much",
    icon: TriangleAlert,
    className: "bg-amber text-foreground",
  },
  far_too_much: {
    label: "Far too much",
    icon: OctagonAlert,
    className: "bg-destructive text-white",
  },
};

export function VerdictBadge({ verdict, className }: { verdict: Verdict; className?: string }) {
  const v = VERDICTS[verdict];
  const Icon = v.icon;
  return (
    <Badge
      className={cn(
        "h-10 gap-2 rounded-full border-2 border-transparent px-4 text-base leading-[22px] font-bold [&>svg]:size-5!",
        v.className,
        className,
      )}
    >
      <Icon aria-hidden />
      {v.label}
    </Badge>
  );
}
