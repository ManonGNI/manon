import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FIN, xEcriture } from "./ecriture";
import { Neige } from "./Neige";
import phrase from "./phrase.json";
import { H, MARINE, OR, OR_CLAIR, W } from "./theme";

// « Noël s'installe au siège » se révèle en doré derrière la luciole, puis le logo apparaît
export const SceneEcriture: React.FC = () => {
  const frame = useCurrentFrame();
  const FONDU_BORD = 36; // bord adouci de la révélation, en px
  // en fin d'écriture, le bord adouci dépasse la dernière lettre pour qu'elle soit entièrement dorée
  const x = xEcriture(frame) + interpolate(frame, [FIN - 6, FIN + 12], [0, FONDU_BORD + 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoOp = interpolate(frame, [FIN + 8, FIN + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoY = interpolate(logoOp, [0, 1], [18, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: MARINE }}>
      <Neige />
      <AbsoluteFill>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="bord-revelation" gradientUnits="userSpaceOnUse" x1={x - FONDU_BORD} y1={0} x2={x} y2={0}>
              <stop offset="0" stopColor="white" />
              <stop offset="1" stopColor="black" />
            </linearGradient>
            <mask id="revelation" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <rect x={0} y={0} width={W} height={H} fill="url(#bord-revelation)" />
            </mask>
            <filter id="lueur" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation={3} />
            </filter>
          </defs>
          <g mask="url(#revelation)">
            {phrase.paths.map((d, i) => (
              <path key={`f${i}`} d={d} fill={OR} />
            ))}
            {phrase.paths.map((d, i) => (
              <path key={`h${i}`} d={d} fill="none" stroke={OR} strokeWidth={6} filter="url(#lueur)" opacity={0.6} />
            ))}
            {phrase.paths.map((d, i) => (
              <path key={`c${i}`} d={d} fill="none" stroke={OR_CLAIR} strokeWidth={1.8} opacity={0.9} />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      <Img
        src={staticFile("logo-blanc.png")}
        style={{ position: "absolute", width: 480, left: (W - 480) / 2, top: 900 + logoY, opacity: logoOp }}
      />
    </AbsoluteFill>
  );
};
