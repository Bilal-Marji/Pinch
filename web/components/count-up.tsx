"use client";

import { useEffect, useState } from "react";

/**
 * Counts from 0 to `to` over 700ms with ease-out (DESIGN.md, Motion).
 * Shows the final number at once when the user prefers reduced motion.
 */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const target = Math.round(to);
  const [value, setValue] = useState(0);

  useEffect(() => {
    // Reduced motion: duration 0, so the first frame shows the final number.
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 700;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // If frames are paused (background tab, slow phone), still land on the real number.
    const done = setTimeout(() => setValue(target), duration + 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(done);
    };
  }, [target]);

  return (
    <span className={className} aria-label={String(target)}>
      {value}
    </span>
  );
}
