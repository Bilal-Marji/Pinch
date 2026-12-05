"use client";

import { ChevronDown, TriangleAlert } from "lucide-react";
import { SALTS, saltProfile } from "@/lib/calibration";
import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

type Props = { value: string; onChange: (id: string) => void };

/**
 * "Which salt did you spread?" as a dropdown. Each salt has its own calibration, so this
 * changes the grams. Starts on "Pick an option": the photo buttons stay off until a salt is chosen.
 */
export function SaltPicker({ value, onChange }: Props) {
  const chosen = value ? saltProfile(value) : null;
  return (
    <div className="surface flex flex-col gap-2 px-4 pt-3.5 pb-4">
      <label htmlFor="salt" className="text-[17px] leading-6 font-bold">
        Which salt did you spread?
      </label>
      <div className="relative">
        <select
          id="salt"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            TYPE.body,
            "h-12 w-full cursor-pointer appearance-none rounded-[14px] border border-border bg-background/70 pr-10 pl-3.5",
            "outline-none focus-visible:outline-3 focus-visible:outline-[rgb(0_113_227/0.5)]",
            !value && "text-muted-foreground",
          )}
        >
          <option value="" disabled>
            Pick an option
          </option>
          {SALTS.map((salt) => (
            <option key={salt.id} value={salt.id}>
              {salt.name}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      {chosen &&
        (chosen.calibrated ? (
          <p className={cn(TYPE.caption, "text-muted-foreground")}>
            {chosen.description}. Measured in our tray test.
          </p>
        ) : (
          <p className={cn(TYPE.caption, "flex items-start gap-1.5 text-amber-text")}>
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {chosen.description}. Estimate only: it uses a typical value, not its own tray test.
          </p>
        ))}
    </div>
  );
}
