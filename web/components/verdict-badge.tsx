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
    className: "bg-card/80 text-foreground border-muted-foreground!",
  },
  within_rate: {
    label: "Within the storm rate",
    icon: Check,
    className: "bg-linear-to-b from-creek-mid to-primary text-primary-foreground",
  },
  too_much: {
    label: "Too much",
    icon: TriangleAlert,
    className: "bg-linear-to-b from-[#F7C766] to-amber text-foreground",
  },
  far_too_much: {
    label: "Far too much",
    icon: OctagonAlert,
    className: "bg-linear-to-b from-[#C8392D] to-destructive text-white",
  },
};

export function VerdictBadge({ verdict, className }: { verdict: Verdict; className?: string }) {
  const v = VERDICTS[verdict];
  const Icon = v.icon;
  return (
    <Badge
      className={cn(
        "h-10 gap-2 rounded-md border border-foreground/18 px-4 text-base leading-[22px] font-bold shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] [&>svg]:size-5!",
        v.className,
        className,
      )}
    >
      <Icon aria-hidden />
      {v.label}
    </Badge>
  );
}
