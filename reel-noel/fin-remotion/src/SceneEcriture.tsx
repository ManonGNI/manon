import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DEBUT, EPAISSEUR, FIN, longueursVisibles, TRAITS } from "./ecriture";
import { Neige } from "./Neige";
import phrase from "./phrase.json";
import { H, MARINE, OR, OR_CLAIR, W } from "./theme";

// « Noël s'installe au siège » se dessine en doré sous la luciole, lettre après lettre, puis le logo apparaît
export const SceneEcriture: React.FC = () => {
  const frame = useCurrentFrame();
  const vis = longueursVisibles(frame);

  const logoOp = interpolate(frame, [DEBUT, DEBUT + 24], [0, 1], {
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
            <mask id="ecriture" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <rect x={0} y={0} width={W} height={H} fill="black" />
              {frame >= FIN ? (
                <rect x={0} y={0} width={W} height={H} fill="white" />
              ) : (
                TRAITS.map((t, i) =>
                  vis[i] > 0 ? (
                    <path key={i} d={t.d} fill="none" stroke="white" strokeWidth={EPAISSEUR} strokeLinecap="round"
                      strokeLinejoin="round" strokeDasharray={`${vis[i]} ${t.l + 50}`} />
                  ) : null,
                )
              )}
            </mask>
            <filter id="lueur" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation={3} />
            </filter>
          </defs>
          <g mask="url(#ecriture)">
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
