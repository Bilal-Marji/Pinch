import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, TYPE } from "@/components/screen";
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
    <main className="flex flex-1 flex-col px-5 pt-[max(56px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))]">
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[64px] leading-[64px] font-bold tracking-[-0.04em]">Pinch</h1>
          <p className="text-xl leading-7">Salt smarter for greener communities.</p>
        </div>

        <section aria-label="How it works" className="surface flex flex-col gap-1 p-3 pb-1">
          <Specimen />
          <ol className="flex flex-col divide-y divide-border px-1">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-4 py-3">
                <span className="label-mono text-primary" aria-hidden>
                  0{i + 1}
                </span>
                <span className="text-[17px] leading-6 font-bold">{s}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="flex flex-col gap-3 pt-6">
        <p className={cn(TYPE.caption, "text-muted-foreground")}>
          Works on bare, dry, dark pavement only.
        </p>
        <Link href="/photo" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
          Check my salt
        </Link>
        <Link
          href="/result?demo=too_much"
          className={cn(buttonVariants({ variant: "link" }), SECONDARY_BUTTON)}
        >
          Try it with a sample photo
        </Link>
      </div>
    </main>
  );
}
