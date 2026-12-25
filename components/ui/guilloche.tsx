const WIDTH = 1200;
const WAVES = Array.from({ length: 30 }, (_, wave) => {
  const points = Array.from({ length: 81 }, (_, step) => {
    const x = (WIDTH / 80) * step;
    const swell = 90 * Math.sin(x / 190) * Math.sin(x / 83 + wave * 0.16);
    return `${x.toFixed(0)} ${(200 + swell + (wave - 15) * 7).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}).join("");

/** The fine woven lines printed on banknotes. Decoration only. */
export function Guilloche({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${WIDTH} 400`} preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 size-full ${className}`}>
      <path d={WAVES} fill="none" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}
