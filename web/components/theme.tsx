"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Mode = "system" | "light" | "dark";
const KEY = "pinch-theme";

/**
 * Runs before first paint (in <head>) so the page never flashes the wrong theme.
 * Follows the phone's setting unless the user picked light or dark.
 */
export const THEME_SCRIPT = `(function(){try{var m=localStorage.getItem("${KEY}")||"system";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

function apply(mode: Mode) {
  const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0B1119" : "#F5F7FA");
}

const NEXT: Record<Mode, Mode> = { system: "light", light: "dark", dark: "system" };
const LABEL: Record<Mode, string> = { system: "Automatic", light: "Light", dark: "Dark" };

/** Appearance switch: Automatic, then Light, then Dark. */
export function ThemeToggle({ className }: { className?: string }) {
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Mode | null) ?? "system";
    // Read the saved choice once on mount; the head script already applied it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(saved);
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem(KEY) ?? "system") === "system") apply("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;
  return (
    <button
      type="button"
      onClick={() => {
        const next = NEXT[mode];
        localStorage.setItem(KEY, next);
        setMode(next);
        apply(next);
      }}
      aria-label={`Appearance: ${LABEL[mode]}. Tap to change.`}
      title={`Appearance: ${LABEL[mode]}`}
      className={cn("glass grid size-11 place-items-center rounded-[14px] text-foreground", className)}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
