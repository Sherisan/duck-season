/**
 * The hunter's shot in flight: a brass slug in a soft glow, dragging a tapered tracer, with a few
 * buckshot pellets fanning out behind it. Drawn with the head at (x, y), flying along `angle`
 * (degrees). `trail` is the tracer's length; `spread` (0..1) is how far the pellets have fanned out.
 * Put <BulletDefs /> once in the same SVG.
 */
export function BulletDefs() {
  return (
    <defs>
      <linearGradient id="ds-bullet-trail" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#ffb44a" stopOpacity="0" />
        <stop offset="1" stopColor="#fff3d0" stopOpacity=".9" />
      </linearGradient>
      <radialGradient id="ds-bullet-halo">
        <stop offset="0" stopColor="#fff3c8" stopOpacity=".8" />
        <stop offset="1" stopColor="#ffb44a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ds-bullet-brass" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffe9a8" />
        <stop offset=".5" stopColor="#e0a640" />
        <stop offset="1" stopColor="#9a5e1c" />
      </linearGradient>
    </defs>
  );
}

/** Buckshot behind the slug: [distance back, sideways offset at full spread]. */
const PELLETS: [number, number][] = [
  [14, -9],
  [22, 8],
  [32, -3],
];

export function Bullet({
  x,
  y,
  angle,
  trail,
  spread = 1,
  side,
}: {
  x: number;
  y: number;
  angle: number;
  trail: number;
  spread?: number;
  /** Fan the pellets out to one side only (+1 = the bullet's left in its own frame, -1 = right). */
  side?: 1 | -1;
}) {
  const len = Math.max(0, trail);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`} pointerEvents="none">
      {len > 2 && <path d={`M-4 -1.8 L${-len} 0 L-4 1.8 Z`} fill="url(#ds-bullet-trail)" />}
      <g transform="scale(0.55)">
      {PELLETS.map(([back, off], i) => (
        <circle key={i} cx={-back} cy={(side ? Math.abs(off) * side : off) * spread} r="2.2" fill="#ffe6a8" />
      ))}
      <circle r="13" fill="url(#ds-bullet-halo)" />
      {/* the slug: a round-nosed brass bullet */}
      <path d="M-9 -4 H3 C8 -4 11 -2 12 0 C11 2 8 4 3 4 H-9 Z" fill="url(#ds-bullet-brass)" stroke="#6b3f12" strokeWidth=".8" />
      </g>
    </g>
  );
}
