"use client";

import dynamic from "next/dynamic";

// three.js only runs in the browser, and loads after the page so it never
// slows the first paint.
const SaltRocks = dynamic(() => import("./salt-rocks").then((m) => m.SaltRocks), { ssr: false });

// Page backdrop: two soft colour glows and slowly turning 3D ice-salt rocks.
// Motion stops under Reduce Motion; the rocks hide under Reduce Transparency.
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <div
        className="glow bg-[rgb(142_197_255/0.5)] dark:bg-[rgb(10_132_255/0.32)]"
        style={{ width: 380, height: 380, left: "-10%", top: "8%", animation: "glow-a 44s ease-in-out infinite alternate" }}
      />
      <div
        className="glow bg-[rgb(159_230_224/0.45)] dark:bg-[rgb(64_200_200/0.2)]"
        style={{ width: 360, height: 360, right: "-12%", top: "52%", animation: "glow-b 52s ease-in-out infinite alternate" }}
      />
      <SaltRocks />
    </div>
  );
}
