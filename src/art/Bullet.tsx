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

/** Sparks thrown from the muzzle: [angle off the barrel (deg), speed, length]. */
const SPARKS: [number, number, number][] = [
  [-16, 520, 7],
  [-7, 640, 9],
  [3, 700, 10],
  [11, 600, 8],
  [19, 480, 6],
  [-24, 380, 5],
  [26, 360, 5],
];

/** Gun smoke puffs: [distance out along the barrel, sideways, start radius, how far it grows, grey]. */
const PUFFS: [number, number, number, number, string][] = [
  [8, 0, 7, 22, '#e8e2d8'],
  [22, -4, 9, 28, '#d6cfc4'],
  [38, 3, 8, 32, '#c9c2b8'],
  [56, -2, 6, 30, '#bdb6ad'],
  [74, 2, 5, 26, '#b2aca4'],
];

/**
 * The blast at the muzzle, `t` seconds after he fires, drawn with the muzzle at (x, y) and the barrel
 * pointing along `angle`: a white-hot flash cone, a shock ring, sparks flying out and falling, and a
 * plume of gun smoke that billows, rises and fades over about 1.8 s.
 */
export function MuzzleBlast({ x, y, angle, t }: { x: number; y: number; angle: number; t: number }) {
  if (t < 0 || t > 1.8) return null;
  const flash = t < 0.09 ? 1 - t / 0.09 : 0;
  const ring = t < 0.32 ? t / 0.32 : -1;
  const rad = (angle * Math.PI) / 180;
  return (
    <g pointerEvents="none">
      {/* smoke, in scene space so it can rise straight up whatever the barrel angle */}
      {PUFFS.map(([d, side, r0, grow, fill], i) => {
        const k = Math.min(1, t / 1.8);
        const ease = 1 - (1 - k) * (1 - k);
        const along = d * (0.4 + ease * 0.9);
        const px = x + Math.cos(rad) * along - Math.sin(rad) * side;
        const py = y + Math.sin(rad) * along + Math.cos(rad) * side - ease * (18 + i * 6);
        const o = (t < 0.06 ? t / 0.06 : 1) * (1 - k) * (0.55 - i * 0.06);
        return <circle key={i} cx={px} cy={py} r={r0 + grow * ease} fill={fill} opacity={Math.max(0, o)} />;
      })}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}>
        {/* shock ring pushed out by the blast */}
        {ring >= 0 && (
          <ellipse cx={10 + ring * 30} cy="0" rx={8 + ring * 60} ry={6 + ring * 46} fill="none" stroke="#fff6e0" strokeWidth={2.4 * (1 - ring)} opacity={0.7 * (1 - ring)} />
        )}
        {/* flash: a jagged cone of burning powder with a white core */}
        {flash > 0 && (
          <g transform={`scale(${0.7 + flash * 0.5})`}>
            <circle cx="14" cy="0" r="34" fill="url(#ds-bullet-halo)" opacity={flash} />
            <path d="M0 -7 L30 -24 L24 -8 L64 -3 L68 0 L64 3 L24 8 L30 24 L0 7 Z" fill="#ff9d3a" opacity={flash} />
            <path d="M0 -5 L22 -14 L18 -5 L46 -1.5 L46 1.5 L18 5 L22 14 L0 5 Z" fill="#ffe08a" opacity={flash} />
            <ellipse cx="12" cy="0" rx="14" ry="4.5" fill="#fffdf4" opacity={flash} />
          </g>
        )}
        {/* sparks flying out, slowing and dropping */}
        {t < 0.4 &&
          SPARKS.map(([a, v, len], i) => {
            const ar = (a * Math.PI) / 180;
            const dist = v * t * (1 - t * 1.1);
            const sx = Math.cos(ar) * dist;
            const sy = Math.sin(ar) * dist;
            return (
              <line
                key={i}
                x1={sx - Math.cos(ar) * len}
                y1={sy - Math.sin(ar) * len}
                x2={sx}
                y2={sy}
                stroke={i % 2 ? '#ffd27a' : '#fff3c4'}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity={1 - t / 0.4}
              />
            );
          })}
      </g>
    </g>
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
