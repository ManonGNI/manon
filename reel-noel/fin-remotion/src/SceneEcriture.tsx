import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DEBUT, DEPARTS, FIN, LONGUEUR, avance, plume, TRAITS } from "./ecriture";
import { DefsLuciole, LuciolesAmbiance } from "./Luciole";
import { Neige } from "./Neige";
import phrase from "./phrase.json";
import { H, MARINE, OR, OR_CLAIR, W } from "./theme";

// « Noël s'installe au siège » écrit par la luciole, trait après trait, puis le logo apparaît
export const SceneEcriture: React.FC = () => {
  const frame = useCurrentFrame();

  // le remplissage doré se révèle derrière la luciole (abscisse maximale atteinte)
  const xMax = useMemo(() => {
    let m = phrase.left - 10;
    const r: number[] = [];
    for (let f = 0; f <= FIN + 2; f++) {
      if (f >= DEBUT) m = Math.max(m, plume(f).x);
      r.push(m);
    }
    return r;
  }, []);

  const trace = LONGUEUR * avance(frame);
  const revele = frame > FIN ? W : xMax[Math.min(frame, xMax.length - 1)] - 6;
  const opRemplissage = interpolate(frame, [DEBUT, FIN - 10, FIN + 8], [0.45, 0.8, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opTrait = interpolate(frame, [FIN, FIN + 14], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoOp = interpolate(frame, [FIN + 8, FIN + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoY = interpolate(logoOp, [0, 1], [18, 0]);
  const ambiance = interpolate(frame, [0, 30], [0, 0.55], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: MARINE }}>
      <Neige />
      <AbsoluteFill>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <DefsLuciole />
            <clipPath id="revelation">
              <rect x={0} y={0} width={Math.max(0, revele)} height={H} />
            </clipPath>
            <filter id="lueur" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation={3} />
            </filter>
          </defs>
          {/* quelques lucioles dorées flottent en arrière-plan */}
          <LuciolesAmbiance frame={frame} nombre={10} opacite={ambiance} zone={{ x: 60, y: 260, w: 960, h: 1400 }} />
          <g clipPath="url(#revelation)" opacity={opRemplissage}>
            {phrase.paths.map((d, i) => (
              <path key={i} d={d} fill={OR} />
            ))}
          </g>
          <g opacity={opTrait}>
            {TRAITS.map((t, i) => {
              const vis = Math.max(0, Math.min(t.l, trace - DEPARTS[i]));
              if (vis <= 0) return null;
              return (
                <g key={i}>
                  <path d={t.d} fill="none" stroke={OR} strokeWidth={6} filter="url(#lueur)" opacity={0.7}
                    strokeDasharray={`${vis} ${t.l + 1}`} />
                  <path d={t.d} fill="none" stroke={OR_CLAIR} strokeWidth={2.2}
                    strokeDasharray={`${vis} ${t.l + 1}`} />
                </g>
              );
            })}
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
