import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, TopBar } from "@/components/screen";
import { Specimen } from "@/components/specimen";
import { cn } from "@/lib/utils";

const STEPS = [
  "Put the square on the salt",
  "Take one photo from above",
  "See grams per m² and your creek",
];

// Screen 1: Start (DESIGN.md, Screens).
export default function StartScreen() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-7 px-4 pt-[max(16px,env(safe-area-inset-top))]">
        <TopBar />
        <div className="flex flex-col gap-2 px-1">
          <h1 className="text-[64px] leading-[64px] font-bold tracking-[-0.04em]">Pinch.</h1>
          <p className="text-xl leading-7 text-muted-foreground">Salt smarter for greener communities.</p>
        </div>

        <section aria-label="How it works" className="surface flex flex-col gap-2 p-3 pb-1.5">
          <Specimen />
          <ol className="flex flex-col divide-y divide-border px-1">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-3.5 py-3 text-[17px] leading-6">
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-cta/12 text-[15px] text-link tabular-nums"
                  aria-hidden
                >
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <p className="px-1 text-[17px] leading-6 text-muted-foreground">
          Not salted yet?{" "}
          <Link href="/plan" className="text-link underline underline-offset-2">
            Work out how much to use
          </Link>
          .
        </p>
      </div>

      <div className="px-3 pt-6 pb-[max(14px,env(safe-area-inset-bottom))]">
        <div className="glass flex flex-col gap-1 rounded-[22px] p-2.5 pb-1">
          <Link href="/photo" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
            Check my salt
          </Link>
          <Link href="/result?demo=too_much" className={cn(buttonVariants({ variant: "link" }), SECONDARY_BUTTON)}>
            Try it with a sample photo
          </Link>
        </div>
      </div>
    </main>
  );
}
