// Start screen picture of what you photograph: the reference square on dark
// pavement with salt grains, and the four corner handles. Drawn, not a photo.

// Fixed pseudo-random grains so the server and browser draw the same picture.
// Rounded so the server and browser print identical numbers (Math.sin can differ in the last digits).
const round = (n: number) => Math.round(n * 100) / 100;

const GRAINS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: round(128 + r(1) * 94), y: round(18 + r(2) * 94), s: round(1.5 + r(3) * 1.5) };
});

export function Specimen() {
  const corners = [
    [124, 14],
    [228, 14],
    [228, 118],
    [124, 118],
  ];
  return (
    <svg
      viewBox="0 0 352 132" preserveAspectRatio="xMidYMid slice"
      className="h-[190px] w-full rounded-[12px]"
      role="img"
      aria-label="A square frame on dark salted pavement, with a circle on each corner"
    >
      <defs>
        <linearGradient id="pave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34373B" />
          <stop offset="1" stopColor="#1E2023" />
        </linearGradient>
        <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#C9D3DC" />
        </linearGradient>
      </defs>
      <rect width="352" height="132" fill="url(#pave)" />
      <rect x="124" y="14" width="104" height="104" fill="#121314" stroke="#9CC7E4" strokeWidth="1.5" />
      {GRAINS.map((g, i) => (
        <rect key={i} x={g.x} y={g.y} width={g.s} height={g.s} fill="#F0F2F4" />
      ))}
      {corners.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="10" fill="url(#chrome)" stroke="rgb(22 34 46 / 0.35)" />
          <circle cx={x} cy={y} r="2.5" fill="#1E5F8C" />
        </g>
      ))}
    </svg>
  );
}
