"use client";

import { SALTS } from "@/lib/calibration";
import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

// Measured salts first, so the default sits at the top.
const OPTIONS = [...SALTS].sort((a, b) => Number(b.calibrated) - Number(a.calibrated));

type Props = { value: string; onChange: (id: string) => void };

/** "Which salt did you spread?" Each salt has its own calibration, so this changes the grams. */
export function SaltPicker({ value, onChange }: Props) {
  return (
    <fieldset className="surface flex flex-col gap-1 p-3">
      <legend className="sr-only">Which salt did you spread?</legend>
      <p aria-hidden className={cn(TYPE.heading, "px-1.5 pt-1 pb-1")}>
        Which salt did you spread?
      </p>
      {OPTIONS.map((salt) => (
        <label
          key={salt.id}
          className={cn(
            "flex min-h-14 cursor-pointer items-start gap-3 rounded-[14px] px-1.5 py-2.5",
            value === salt.id && "bg-foreground/5",
          )}
        >
          <input
            type="radio"
            name="salt"
            value={salt.id}
            checked={value === salt.id}
            onChange={() => onChange(salt.id)}
            className="mt-[3px] size-5 shrink-0 accent-[var(--link)]"
          />
          <span className="flex flex-col">
            <span className={TYPE.body}>{salt.name}</span>
            <span className={cn(TYPE.caption, "text-muted-foreground")}>
              {salt.calibrated
                ? `${salt.description}. Measured in our tray test.`
                : "Estimate only: it hasn't had its own tray test yet."}
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
