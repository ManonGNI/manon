import React from "react";
import { random } from "remotion";
import { OR } from "./theme";

export type Point = { x: number; y: number };

// Dégradés partagés (à placer une fois dans <defs>)
export const DefsLuciole: React.FC = () => (
  <>
    <radialGradient id="luciole-halo">
      <stop offset="0" stopColor="#FFF4D6" stopOpacity={1} />
      <stop offset="0.18" stopColor="#F6DFA0" stopOpacity={0.95} />
      <stop offset="0.45" stopColor={OR} stopOpacity={0.45} />
      <stop offset="1" stopColor={OR} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="luciole-douce">
      <stop offset="0" stopColor="#F6DFA0" stopOpacity={0.9} />
      <stop offset="0.5" stopColor={OR} stopOpacity={0.35} />
      <stop offset="1" stopColor={OR} stopOpacity={0} />
    </radialGradient>
    <filter id="luciole-flou" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={5} />
    </filter>
  </>
);

// Luciole : point de lumière dorée très vif, suivi d'une longue traînée fine et effilée (effet comète)
export const Luciole: React.FC<{
  readonly frame: number;
  readonly position: (f: number) => Point | null; // position (images fractionnaires acceptées)
  readonly rayon?: number;
  readonly intensite?: number;
  readonly trainee?: number; // durée de la traînée, en images
}> = ({ frame, position, rayon = 40, intensite = 1, trainee = 18 }) => {
  const p = position(frame);
  if (!p || intensite <= 0) return null;
  const souffle = 0.9 + 0.1 * Math.sin(frame / 2.3) * Math.sin(frame / 4.1 + 1);
  const pas = 0.25;
  const n = Math.round(trainee / pas);
  const pts: (Point | null)[] = [];
  for (let k = 0; k <= n; k++) pts.push(position(frame - k * pas));
  const segs: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const a = pts[k];
    const b = pts[k + 1];
    if (!a || !b) break;
    if (Math.hypot(a.x - b.x, a.y - b.y) > 60) continue; // la plume se lève entre deux lettres
    const u = 1 - k / n; // 1 près de la tête, 0 au bout
    const e = Math.pow(u, 1.6);
    segs.push(
      <g key={k}>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={OR} strokeLinecap="round"
          strokeWidth={0.4 + rayon * 0.32 * e} opacity={0.35 * e * intensite} filter="url(#luciole-flou)" />
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#FFE9B8" strokeLinecap="round"
          strokeWidth={0.3 + rayon * 0.09 * e} opacity={Math.min(1, 1.2 * u) * intensite} />
      </g>,
    );
  }
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {segs}
      <circle cx={p.x} cy={p.y} r={rayon * 2.2} fill="url(#luciole-douce)" opacity={0.3 * souffle * intensite} />
      <circle cx={p.x} cy={p.y} r={rayon} fill="url(#luciole-halo)" opacity={souffle * intensite} />
      <circle cx={p.x} cy={p.y} r={rayon * 0.13} fill="#FFFBF0" opacity={intensite} />
    </g>
  );
};

// Éclat lumineux doré (transition, comme dans la vidéo de référence)
export const Eclat: React.FC<{ readonly x: number; readonly y: number; readonly force: number }> = ({ x, y, force }) =>
  force <= 0 ? null : (
    <g style={{ mixBlendMode: "screen" }}>
      <circle cx={x} cy={y} r={260 + 900 * force} fill="url(#luciole-douce)" opacity={0.85 * force} />
      <circle cx={x} cy={y} r={90 + 160 * force} fill="url(#luciole-halo)" opacity={force} />
    </g>
  );

// Lucioles d'ambiance : quelques points dorés qui flottent lentement et s'allument / s'éteignent
export const LuciolesAmbiance: React.FC<{
  readonly frame: number;
  readonly nombre?: number;
  readonly opacite?: number;
  readonly zone?: { x: number; y: number; w: number; h: number };
}> = ({ frame, nombre = 12, opacite = 1, zone = { x: 0, y: 0, w: 1080, h: 1920 } }) => {
  const t = frame / 30;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={opacite}>
      {new Array(nombre).fill(0).map((_, i) => {
        const x0 = zone.x + random(`lx-${i}`) * zone.w;
        const y0 = zone.y + random(`ly-${i}`) * zone.h;
        const ax = 25 + random(`lax-${i}`) * 45;
        const ay = 20 + random(`lay-${i}`) * 40;
        const w1 = 0.25 + random(`lw1-${i}`) * 0.3;
        const w2 = 0.2 + random(`lw2-${i}`) * 0.3;
        const ph = random(`lph-${i}`) * 6.28;
        const x = x0 + ax * Math.sin(t * w1 * 6.28 + ph);
        const y = y0 + ay * Math.sin(t * w2 * 6.28 + ph * 1.7) - 12 * t;
        const pulse = Math.max(0, Math.sin(t * (0.5 + random(`lp-${i}`) * 0.6) * 6.28 + ph));
        const r = 14 + random(`lr-${i}`) * 16;
        return <circle key={i} cx={x} cy={y} r={r} fill="url(#luciole-douce)" opacity={0.15 + 0.75 * pulse * pulse} />;
      })}
    </g>
  );
};
