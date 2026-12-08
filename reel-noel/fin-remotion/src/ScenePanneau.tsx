import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { H, OR, OR_CLAIR, W } from "./theme";
import { barre, FIN_FIL, progressionFil } from "./trajet";

// Panneau Groupe National Immobilier : la barre du logo s'illumine en or au passage de la luciole
export const ScenePanneau: React.FC = () => {
  const frame = useCurrentFrame();
  const b = barre(frame);
  const p = progressionFil(frame);
  const xs = b.x1 + (b.x2 - b.x1) * p;
  const ys = b.y1 + (b.y2 - b.y1) * p;
  // une fois allumée, la barre « respire » doucement
  const pouls = frame > FIN_FIL ? 0.85 + 0.15 * Math.sin((frame - FIN_FIL) / 5) : 1;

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
          {/* la barre est légèrement dorée dès le début */}
          <g opacity={0.55}>
            <line x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke={OR} strokeWidth={26} strokeLinecap="round" filter="url(#halo-or)" opacity={0.5} />
            <line x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke={OR} strokeWidth={14} strokeLinecap="round" />
          </g>
          {p > 0 && (
            <g opacity={pouls}>
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR} strokeWidth={40} strokeLinecap="round" filter="url(#halo-or)" opacity={0.7} />
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR} strokeWidth={22} strokeLinecap="round" filter="url(#halo-fin)" />
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR} strokeWidth={16} strokeLinecap="round" />
              <line x1={b.x1} y1={b.y1} x2={xs} y2={ys} stroke={OR_CLAIR} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            </g>
          )}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
