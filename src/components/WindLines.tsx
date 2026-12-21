/**
 * Hero backdrop: soft streamlines, like wind bending around the lee of an island,
 * with streaks of light gusting along them. Pure SVG + CSS, rendered on the server.
 */
const W = 1600;
const H = 900;
const LINES = 22;

function streamline(i: number) {
  const t = i / (LINES - 1);
  const y0 = 60 + t * (H - 120);
  // Lines bow around a calm pocket at the right of the hero (the "lee").
  const pocketX = W * 0.78;
  const pocketY = H * 0.42;
  const pts: string[] = [];
  for (let x = -40; x <= W + 40; x += 40) {
    const dx = (x - pocketX) / 420;
    const dist = y0 - pocketY;
    const push = Math.sign(dist || 1) * 150 * Math.exp(-dx * dx) * Math.exp(-(dist * dist) / (2 * 260 * 260));
    const wave = Math.sin(x / 260 + i * 0.55) * 14 + Math.sin(x / 120 + i) * 4;
    pts.push(`${x.toFixed(0)},${(y0 + push + wave).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
}

const paths = Array.from({ length: LINES }, (_, i) => streamline(i));

export function WindLines() {
  return (
    <svg className="wind" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="wind-fade" x1="0" x2="1">
          <stop offset="0" stopColor="#b9e1ff" stopOpacity="0" />
          <stop offset="0.25" stopColor="#b9e1ff" stopOpacity="1" />
          <stop offset="0.85" stopColor="#b9e1ff" stopOpacity="1" />
          <stop offset="1" stopColor="#b9e1ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="wind__base" stroke="url(#wind-fade)">
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g className="wind__gusts">
        {paths.map((d, i) =>
          i % 3 === 1 ? (
            <path
              key={i}
              d={d}
              pathLength={1000}
              style={{ animationDelay: `${-((i * 1.7) % 9).toFixed(1)}s`, animationDuration: `${7 + (i % 4) * 1.5}s` }}
            />
          ) : null,
        )}
      </g>
    </svg>
  );
}
