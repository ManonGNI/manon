import React from "react";
import { random } from "remotion";
import { OR, OR_CLAIR } from "./theme";

// Étincelles émises depuis une suite de points (une « source » par image passée).
// sources[k] = position de la source k images avant l'image courante.
export type Point = { x: number; y: number };

export const Etincelles: React.FC<{
  readonly frame: number;
  readonly source: (f: number) => Point | null; // position de l'émetteur à l'image f (null = inactif)
  readonly parImage?: number;
  readonly vie?: number; // durée de vie en images
  readonly graine: string;
  readonly echelle?: number;
}> = ({ frame, source, parImage = 3, vie = 18, graine, echelle = 1 }) => {
  const parts: React.ReactNode[] = [];
  for (let f = frame - vie; f <= frame; f++) {
    if (f < 0) continue;
    const p = source(f);
    if (!p) continue;
    for (let k = 0; k < parImage; k++) {
      const id = `${graine}-${f}-${k}`;
      const age = (frame - f) / vie; // 0 → 1
      const ang = random(`${id}-a`) * Math.PI * 2;
      const vit = (40 + 120 * random(`${id}-v`)) * echelle;
      const dt = (frame - f) / 30;
      const x = p.x + Math.cos(ang) * vit * dt;
      const y = p.y + Math.sin(ang) * vit * dt + 90 * dt * dt * echelle; // légère gravité
      const r = (1.2 + 2.6 * random(`${id}-r`)) * echelle * (1 - age * 0.6);
      const op = (1 - age) * (0.55 + 0.45 * random(`${id}-o`));
      parts.push(
        <circle key={id} cx={x} cy={y} r={r} fill={random(`${id}-c`) > 0.5 ? OR_CLAIR : OR} opacity={op} />,
      );
    }
  }
  return <g style={{ mixBlendMode: "screen" }}>{parts}</g>;
};

// Petite étoile scintillante à 4 branches
export const Scintillement: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly taille: number;
  readonly opacite: number;
  readonly rotation?: number;
}> = ({ x, y, taille, opacite, rotation = 0 }) => {
  const s = taille;
  const d = `M 0 ${-s} Q 0 0 ${s} 0 Q 0 0 0 ${s} Q 0 0 ${-s} 0 Q 0 0 0 ${-s} Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation})`} opacity={opacite}>
      <path d={d} fill={OR_CLAIR} />
      <circle r={s * 0.18} fill="white" />
    </g>
  );
};
