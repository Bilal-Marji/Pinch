import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PRIMARY_BUTTON, Screen, TYPE } from "@/components/screen";
import { cn } from "@/lib/utils";

// Branded "page not found" (DESIGN.md, Screens).
export default function NotFound() {
  return (
    <Screen
      back="/"
      actions={
        <Link href="/" className={cn(buttonVariants(), PRIMARY_BUTTON)}>
          Back to Pinch
        </Link>
      }
    >
      <h1 className={TYPE.title}>Nothing here.</h1>
      <p className={cn(TYPE.body, "text-muted-foreground")}>
        This page doesn&apos;t exist. Start again from the beginning to check your salt.
      </p>
    </Screen>
  );
}
