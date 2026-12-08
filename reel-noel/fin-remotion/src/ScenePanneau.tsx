import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, random, staticFile, useCurrentFrame } from "remotion";
import bar from "./barTrack.json";
import { Etincelles, Scintillement } from "./Etincelles";
import { H, OR, OR_CLAIR, W } from "./theme";

// Position de la barre lumineuse du panneau (suivie image par image : [xHaut, yHaut, xBas, yBas])
const barre = (f: number) => {
  const r = bar[Math.max(0, Math.min(bar.length - 1, Math.round(f)))];
  return { x1: r[0], y1: r[1], x2: r[2], y2: r[3] };
};

const DEBUT_FIL = 8; // le fil doré commence à parcourir la barre
const FIN_FIL = 32; // la barre est entièrement dorée

const progression = (f: number) =>
  interpolate(f, [DEBUT_FIL, FIN_FIL], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

// Pointe du fil (là où il est en train de « s'allumer »)
const pointe = (f: number) => {
  if (f < DEBUT_FIL || f > FIN_FIL + 2) return null;
  const b = barre(f);
  const p = progression(f);
  return { x: b.x1 + (b.x2 - b.x1) * p, y: b.y1 + (b.y2 - b.y1) * p };
};

export const ScenePanneau: React.FC = () => {
  const frame = useCurrentFrame();
  const b = barre(frame);
  const p = progression(frame);
  const xs = b.x1 + (b.x2 - b.x1) * p;
  const ys = b.y1 + (b.y2 - b.y1) * p;
  // fin d'animation : léger pouls lumineux de la barre dorée
  const pouls = frame > FIN_FIL ? 0.85 + 0.15 * Math.sin((frame - FIN_FIL) / 4) : 1;

  const etoiles = new Array(6).fill(0).map((_, i) => {
    const debut = FIN_FIL - 4 + Math.floor(random(`e-${i}`) * 26);
    const op = interpolate(frame, [debut, debut + 5, debut + 12], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const k = 0.08 + random(`k-${i}`) * 0.84;
    return {
      x: b.x1 + (b.x2 - b.x1) * k + (random(`dx-${i}`) - 0.5) * 18,
      y: b.y1 + (b.y2 - b.y1) * k,
      taille: 14 + random(`t-${i}`) * 16,
      op,
      rot: (frame - debut) * 4,
    };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <OffthreadVideo src={staticFile("panneau.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      <AbsoluteFill>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="halo-or" x="-200%" y="-20%" width="500%" height="140%">
              <feGaussianBlur stdDeviation={14} />
            </filter>
            <filter id="halo-fin" x="-200%" y="-20%" width="500%" height="140%">
              <feGaussianBlur stdDeviation={4} />
            </filter>
          </defs>
          {p > 0 && (
            <g opacity={pouls}>
              {/* halo large */}
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR} strokeWidth={40} strokeLinecap="round" filter="url(#halo-or)" opacity={0.75} />
              {/* fil doré qui recouvre la barre blanche */}
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR} strokeWidth={22} strokeLinecap="round" filter="url(#halo-fin)" />
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR} strokeWidth={16} strokeLinecap="round" />
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR_CLAIR} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
            </g>
          )}
          <Etincelles frame={frame} source={pointe} graine="barre" parImage={4} vie={16} />
          {frame >= DEBUT_FIL && frame <= FIN_FIL + 2 && (
            <Scintillement x={xs} y={ys} taille={34} opacite={1} rotation={frame * 6} />
          )}
          {etoiles.map((e, i) => (
            <Scintillement key={i} x={e.x} y={e.y} taille={e.taille} opacite={e.op} rotation={e.rot} />
          ))}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
