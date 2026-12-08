import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { H, W } from "./theme";

// Neige douce : flocons sur plusieurs plans de profondeur (petits = lents et discrets)
export const Neige: React.FC<{ readonly nombre?: number }> = ({ nombre = 90 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const flocons = useMemo(
    () =>
      new Array(nombre).fill(0).map((_, i) => {
        const z = random(`z-${i}`);
        return {
          x: random(`x-${i}`) * W,
          y: (random(`y-${i}`) * 2 - 1) * H,
          r: 1.6 + 4.2 * z,
          v: 35 + 75 * z,
          a: (70 + 120 * z) / 255,
          amp: 6 + 16 * z,
          per: 3.5 + 2.5 * random(`p-${i}`),
          ph: random(`ph-${i}`) * Math.PI * 2,
        };
      }),
    [nombre],
  );

  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="flou-neige" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={1.2} />
          </filter>
        </defs>
        <g filter="url(#flou-neige)">
          {flocons.map((f, i) => {
            const y = ((((f.y + f.v * t) % (H + 40)) + (H + 40)) % (H + 40)) - 20;
            const x = f.x + f.amp * Math.sin((2 * Math.PI * t) / f.per + f.ph);
            return <circle key={i} cx={x} cy={y} r={f.r} fill="white" opacity={f.a} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
