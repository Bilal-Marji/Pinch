import Link from "next/link";
import { cn } from "@/lib/utils";

/** Full-width 56px primary button (DESIGN.md, Touch). Add to buttonVariants() or <Button>. */
export const PRIMARY_BUTTON = "btn-glossy h-14 w-full text-base leading-[22px] font-bold";
/** Secondary action as a plain text link, still 48px tall. */
export const SECONDARY_BUTTON = "h-12 text-base font-bold";

/** Type styles from DESIGN.md, Type. */
export const TYPE = {
  figure: "text-[104px] leading-[96px] font-bold tabular-nums tracking-[-0.04em]",
  title: "text-[32px] leading-[38px] font-bold tracking-[-0.01em]",
  heading: "text-[22px] leading-7 font-bold",
  body: "text-lg leading-[26px]",
  label: "text-base leading-[22px] font-bold",
  caption: "text-sm leading-5",
} as const;

/** "Step 2 of 3" label plus three segments (DESIGN.md, Progress). */
export function StepHeader({ step, label, dark }: { step: 1 | 2 | 3; label: string; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className={cn("label-mono", dark ? "text-white/75" : "text-muted-foreground")}>
        Step {step} of 3 / {label}
      </p>
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              "h-[3px] flex-1 rounded-full",
              i <= step ? "bg-linear-to-r from-creek-mid to-primary" : dark ? "bg-white/20" : "bg-foreground/12",
            )}
          />
        ))}
      </div>
    </div>
  );
}

type ScreenProps = {
  /** Where the Back link goes. Leave out for no Back link. */
  back?: string;
  /** Shows the step progress header. */
  step?: { n: 1 | 2 | 3; label: string };
  /** Dark backdrop (the Photo screen). */
  dark?: boolean;
  /** Buttons pinned to the bottom, in thumb reach. */
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/** One step of the flow: Back link, step progress, content, actions at the bottom. */
export function Screen({ back, step, dark, actions, className, children }: ScreenProps) {
  return (
    <main
      className={cn(
        "flex flex-1 flex-col",
        dark && "bg-[radial-gradient(340px_340px_at_0%_0%,rgb(47_119_168/0.35),transparent_70%),linear-gradient(#1C2B38,#0F1820)] text-white",
        className,
      )}
    >
      <div className="flex flex-1 flex-col gap-6 px-5 pt-[max(24px,env(safe-area-inset-top))]">
        {(back || step) && (
          <div className="flex flex-col gap-4">
            {back && (
              <Link
                href={back}
                className={cn(
                  "-ml-1 self-start p-1 text-base font-bold underline-offset-4 hover:underline",
                  dark ? "text-white" : "text-primary",
                )}
              >
                Back
              </Link>
            )}
            {step && <StepHeader step={step.n} label={step.label} dark={dark} />}
          </div>
        )}
        {children}
      </div>
      {actions && (
        <div className="flex flex-col gap-3 px-5 pt-4 pb-[max(24px,env(safe-area-inset-bottom))]">
          {actions}
        </div>
      )}
    </main>
  );
}
