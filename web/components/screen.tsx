import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme";

/** Primary action: flat blue, 54px, full width (DESIGN.md, Buttons). */
export const PRIMARY_BUTTON =
  "btn-primary bg-cta text-white hover:bg-[var(--cta-hover)] active:bg-[var(--cta-hover)] h-[54px] w-full rounded-[14px] text-[17px] leading-[22px] font-bold";
/** Secondary action: plain blue text, regular weight, still 48px tall. */
export const SECONDARY_BUTTON = "h-12 text-[17px] font-normal text-link hover:no-underline";

/** Type styles (DESIGN.md, Type). Bold only for the number, titles and the button. */
export const TYPE = {
  figure: "text-[104px] leading-[96px] font-bold tabular-nums tracking-[-0.04em]",
  title: "text-[30px] leading-[36px] font-bold tracking-[-0.015em]",
  heading: "text-[22px] leading-7 font-bold",
  /** Heading at the top of a panel. */
  panel: "text-[17px] leading-6 font-bold",
  body: "text-[17px] leading-[25px]",
  label: "text-base leading-[22px]",
  caption: "text-sm leading-5",
} as const;

type ScreenProps = {
  /** Where the Back button goes. Leave out for no Back button. */
  back?: string;
  /** "Step 2 of 3 · Result" in the top bar. */
  step?: { n: 1 | 2 | 3; label: string };
  /** Dark backdrop (the scanner). */
  dark?: boolean;
  /** Buttons pinned to the bottom in a glass dock, in thumb reach. */
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/** Top bar: Back, the step, and the appearance switch. */
export function TopBar({ back, step, dark }: Pick<ScreenProps, "back" | "step" | "dark">) {
  return (
    <div className="flex h-11 items-center gap-3">
      {back ? (
        <Link
          href={back}
          aria-label="Back"
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-[14px]",
            dark ? "glass-dark" : "glass text-foreground",
          )}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
      ) : (
        <span className="size-11 shrink-0" aria-hidden />
      )}
      <p className={cn("flex-1 text-[15px] leading-5", dark ? "text-white/80" : "text-muted-foreground")}>
        {step ? `Step ${step.n} of 3 · ${step.label}` : ""}
      </p>
      <ThemeToggle className={dark ? "glass-dark text-white" : undefined} />
    </div>
  );
}

/** One step of the flow: top bar, content, actions in a glass dock at the bottom. */
export function Screen({ back, step, dark, actions, className, children }: ScreenProps) {
  return (
    <main
      className={cn(
        "flex flex-1 flex-col",
        dark && "bg-[radial-gradient(360px_360px_at_0%_0%,rgb(10_132_255/0.28),transparent_70%),linear-gradient(#17222E,#0B1119)] text-white",
        className,
      )}
    >
      <div className="flex flex-1 flex-col gap-6 px-4 pt-[max(16px,env(safe-area-inset-top))]">
        <TopBar back={back} step={step} dark={dark} />
        <div className="flex flex-1 flex-col gap-6 px-1">{children}</div>
      </div>
      {actions && (
        <div className="px-3 pt-4 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className={cn("flex flex-col gap-1 rounded-[22px] p-2.5 pb-1", dark ? "glass-dark" : "glass")}>
            {actions}
          </div>
        </div>
      )}
    </main>
  );
}
