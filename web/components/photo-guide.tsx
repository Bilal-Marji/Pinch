// "How to take the photo" picture for the Photo screen: a phone held flat above
// the reference square, with the square filling most of the screen.

// Rounded so the server and browser print identical numbers (Math.sin can differ in the last digits).
const round = (n: number) => Math.round(n * 100) / 100;

const GRAINS = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: round(112 + r(1) * 96), y: round(52 + r(2) * 96), s: round(1.6 + r(3) * 1.6) };
});

export function PhotoGuide() {
  return (
    <svg
      viewBox="0 0 320 200"
      className="h-auto w-full"
      role="img"
      aria-label="A phone held flat above the square, with the square filling most of the screen"
    >
      {/* pavement */}
      <rect x="0" y="0" width="320" height="200" rx="16" className="fill-[#2A2D31] dark:fill-[#1D2026]" />
      {/* square on the pavement, seen through the phone */}
      <rect x="104" y="44" width="112" height="112" fill="#111213" stroke="#9CC7E4" strokeWidth="2" />
      {GRAINS.map((g, i) => (
        <rect key={i} x={g.x} y={g.y} width={g.s} height={g.s} fill="#EEF1F4" />
      ))}
      {/* phone frame around the square: the square fills most of it */}
      <rect x="92" y="18" width="136" height="164" rx="20" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.92" />
      <rect x="140" y="24" width="40" height="6" rx="3" fill="#FFFFFF" opacity="0.7" />
      {/* "fills the frame" arrows */}
      <path d="M60 100h30M260 100h-30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M84 94l6 6-6 6M236 94l-6 6 6 6" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    </svg>
  );
}
