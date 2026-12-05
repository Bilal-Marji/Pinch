// Page backdrop: two soft colour glows and slow-drifting rock-salt crystals.
// The largest crystals act as glass lenses (they bend the glow behind them).
// Only transform is animated, so it stays smooth; it stops under Reduce Motion
// and the crystals hide under Reduce Transparency (globals.css).

type Pt = [number, number];

// Seeded random so the server and the browser draw the same crystals.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** An irregular rock-salt outline: 7 to 9 points with uneven radius, in 0..100 space. */
function outline(seed: number): Pt[] {
  const r = rng(seed);
  const n = 7 + Math.floor(r() * 3);
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.5;
    const d = 38 + r() * 12;
    // Rounded so the server and browser print identical numbers.
    pts.push([Math.round((50 + Math.cos(a) * d) * 100) / 100, Math.round((50 + Math.sin(a) * d * (0.82 + r() * 0.18)) * 100) / 100]);
  }
  return pts;
}

const CRYSTALS = [
  // left%, top%, size px, seed, float animation, seconds, lens
  { x: 8, y: 14, s: 120, seed: 11, anim: "float-a", t: 46, lens: true },
  { x: 70, y: 9, s: 64, seed: 23, anim: "float-b", t: 52, lens: false },
  { x: 62, y: 38, s: 150, seed: 37, anim: "float-c", t: 58, lens: true },
  { x: 14, y: 52, s: 46, seed: 41, anim: "float-b", t: 40, lens: false },
  { x: 40, y: 70, s: 96, seed: 53, anim: "float-a", t: 50, lens: true },
  { x: 82, y: 74, s: 38, seed: 67, anim: "float-c", t: 44, lens: false },
  { x: 30, y: 30, s: 28, seed: 71, anim: "float-b", t: 36, lens: false },
  { x: 86, y: 52, s: 54, seed: 83, anim: "float-a", t: 48, lens: false },
  { x: 6, y: 84, s: 70, seed: 97, anim: "float-c", t: 54, lens: false },
];

function Crystal({ seed }: { seed: number }) {
  const pts = outline(seed);
  const poly = pts.map((p) => p.join(",")).join(" ");
  const clip = `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(", ")})`;
  // Facets: a lit top face and a shaded lower face, meeting off-centre, for a 3D read.
  const c: Pt = [46, 44];
  const n = pts.length;
  const top = [c, ...pts.slice(Math.floor(n * 0.55), n), pts[0]];
  const low = [c, ...pts.slice(1, Math.floor(n * 0.5) + 1)];
  const toStr = (a: Pt[]) => a.map((p) => p.join(",")).join(" ");
  return (
    <>
      <div className="body" style={{ clipPath: clip }} />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <polygon points={poly} className="fill-white/30 dark:fill-white/[0.07]" />
        <polygon points={toStr(top)} className="fill-white/45 dark:fill-white/10" />
        <polygon points={toStr(low)} className="fill-[#7FA6C9]/18 dark:fill-[#6CB2FF]/8" />
        <polyline
          points={toStr([pts[Math.floor(n * 0.6)], c, pts[1]])}
          fill="none"
          className="stroke-white/70 dark:stroke-white/20"
          strokeWidth={0.8}
          strokeLinejoin="round"
        />
        <polygon
          points={poly}
          fill="none"
          className="stroke-white/85 dark:stroke-white/25"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
}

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
      {CRYSTALS.map((k) => (
        <div
          key={k.seed}
          className={`crystal ${k.lens ? "lens" : ""}`}
          style={{
            left: `${k.x}%`,
            top: `${k.y}%`,
            width: k.s,
            height: k.s,
            animation: `${k.anim} ${k.t}s ease-in-out infinite alternate`,
          }}
        >
          <Crystal seed={k.seed} />
        </div>
      ))}
    </div>
  );
}
