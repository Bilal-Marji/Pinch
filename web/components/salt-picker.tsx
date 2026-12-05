"use client";

import { Check } from "lucide-react";
import { SALTS } from "@/lib/calibration";
import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

// Measured salts first, so the default sits at the top.
const OPTIONS = [...SALTS].sort((a, b) => Number(b.calibrated) - Number(a.calibrated));

type Props = { value: string; onChange: (id: string) => void };

/**
 * "Which salt did you spread?" Each salt has its own calibration, so this changes the grams.
 * iOS-style list: rows divided by hairlines, a blue checkmark on the chosen salt.
 * Real radio inputs underneath, so keyboard and screen readers work as usual.
 */
export function SaltPicker({ value, onChange }: Props) {
  return (
    <fieldset className="surface flex flex-col px-4 pt-3.5 pb-1">
      <legend className="sr-only">Which salt did you spread?</legend>
      <p aria-hidden className="pb-1 text-[17px] leading-6 font-bold">
        Which salt did you spread?
      </p>
      <div className="flex flex-col divide-y divide-border">
        {OPTIONS.map((salt) => {
          const selected = value === salt.id;
          return (
            <label
              key={salt.id}
              className="group flex min-h-14 cursor-pointer items-center gap-3 py-3 has-[:focus-visible]:rounded-[10px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[rgb(0_113_227/0.5)]"
            >
              <input
                type="radio"
                name="salt"
                value={salt.id}
                checked={selected}
                onChange={() => onChange(salt.id)}
                className="sr-only"
              />
              <span className="flex flex-1 flex-col">
                <span className={TYPE.body}>{salt.name}</span>
                <span className={cn(TYPE.caption, salt.calibrated ? "text-muted-foreground" : "text-amber-text")}>
                  {salt.calibrated
                    ? `${salt.description}. Measured in our tray test.`
                    : "Estimate only: it hasn't had its own tray test yet."}
                </span>
              </span>
              <Check
                aria-hidden
                className={cn("size-5 shrink-0 text-link transition-opacity", selected ? "opacity-100" : "opacity-0")}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
