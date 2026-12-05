import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Screen 1: Start (DESIGN.md, Screens).
export default function StartScreen() {
  return (
    <main className="flex flex-1 flex-col px-5 pt-16 pb-[max(24px,env(safe-area-inset-bottom))]">
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] leading-[38px] font-bold">Pinch</h1>
          <p className="text-lg leading-[26px]">
            Salt smarter for greener communities.
          </p>
        </div>

        <p className="text-lg leading-[26px]">
          Take one photo of salted pavement. We tell you if it&apos;s more than
          a storm needs, and which creek&apos;s watershed you&apos;re in.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm leading-5 text-muted-foreground">
          Works on bare, dry, dark pavement only.
        </p>
        <Link
          href="/photo"
          className={cn(
            buttonVariants(),
            "h-14 w-full text-base leading-[22px] font-bold",
          )}
        >
          Check my salt
        </Link>
      </div>
    </main>
  );
}
