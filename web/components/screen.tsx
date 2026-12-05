import Link from "next/link";
import { cn } from "@/lib/utils";

/** Full-width 56px primary button (DESIGN.md, Touch). Add to buttonVariants() or <Button>. */
export const PRIMARY_BUTTON = "h-14 w-full text-base leading-[22px] font-bold";
/** Secondary action as a plain text link, still 48px tall. */
export const SECONDARY_BUTTON = "h-12 text-base font-bold";

/** Type styles from DESIGN.md, Type. */
export const TYPE = {
  figure: "text-[88px] leading-[88px] font-bold tabular-nums tracking-tight",
  title: "text-[32px] leading-[38px] font-bold",
  heading: "text-[22px] leading-7 font-bold",
  body: "text-lg leading-[26px]",
  label: "text-base leading-[22px] font-bold",
  caption: "text-sm leading-5",
} as const;

type ScreenProps = {
  /** Where the Back link goes. Leave out for no Back link. */
  back?: string;
  /** Buttons pinned to the bottom, in thumb reach. */
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/** One step of the flow: optional Back link, content, actions at the bottom. */
export function Screen({ back, actions, className, children }: ScreenProps) {
  return (
    <main className={cn("flex flex-1 flex-col", className)}>
      <div className="flex flex-1 flex-col gap-6 px-5 pt-6">
        {back && (
          <Link
            href={back}
            className="-ml-1 self-start p-1 text-base font-bold text-primary underline-offset-4 hover:underline"
          >
            Back
          </Link>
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
