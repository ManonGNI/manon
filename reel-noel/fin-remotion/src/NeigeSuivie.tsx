import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import neige from "./neigeSuivie.json";
import { H, W } from "./theme";

// Neige qui suit les personnes : trajectoires précalculées (assets/neige_suivie.py) à partir du mouvement de l'image
export const NeigeSuivie: React.FC = () => {
  const frame = useCurrentFrame();
  const ligne = neige.trajets[Math.max(0, Math.min(neige.trajets.length - 1, frame))];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="flou-neige-suivie" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={1.2} />
          </filter>
        </defs>
        <g filter="url(#flou-neige-suivie)">
          {neige.flocons.map((f, i) => (
            <circle key={i} cx={ligne[2 * i]} cy={ligne[2 * i + 1]} r={f.r} fill="white" opacity={f.a} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
