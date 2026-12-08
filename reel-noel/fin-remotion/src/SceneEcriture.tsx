import React, { useMemo } from "react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Etincelles, Scintillement } from "./Etincelles";
import { Neige } from "./Neige";
import phrase from "./phrase.json";
import { H, MARINE, OR, OR_CLAIR, W } from "./theme";

// « Noël s'installe au siège » écrit par le fil doré, trait après trait, puis le logo apparaît
const DEBUT = 6;
const FIN = 70;

// Chaque lettre est découpée en traits (sous-chemins) tracés l'un après l'autre, de gauche à droite
const TRAITS = phrase.paths
  .flatMap((d) => d.split(/(?=M)/).map((s) => s.trim()).filter(Boolean))
  .map((d) => ({ d, l: getLength(d) }))
  .filter((t) => t.l > 1);
const DEPARTS: number[] = [];
let cumul = 0;
for (const t of TRAITS) {
  DEPARTS.push(cumul);
  cumul += t.l;
}
const LONGUEUR = cumul;

const avance = (f: number) =>
  interpolate(f, [DEBUT, FIN], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

const pointA = (longueur: number) => {
  let i = DEPARTS.findIndex((s, k) => longueur < s + TRAITS[k].l);
  if (i < 0) i = TRAITS.length - 1;
  const local = Math.max(0, Math.min(TRAITS[i].l - 0.01, longueur - DEPARTS[i]));
  return getPointAtLength(TRAITS[i].d, local) ?? { x: phrase.right, y: phrase.top };
};

export const SceneEcriture: React.FC = () => {
  const frame = useCurrentFrame();

  // position de la plume à chaque image (pointe lumineuse + étincelles)
  const plume = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let f = 0; f <= FIN + 2; f++) pts.push(pointA(LONGUEUR * avance(f)));
    return pts;
  }, []);
  const source = (f: number) => (f >= DEBUT && f <= FIN ? plume[f] : null);

  const trace = LONGUEUR * avance(frame);
  const pen = frame >= DEBUT && frame <= FIN ? plume[frame] : null;

  // le remplissage doré se révèle derrière la plume (abscisse maximale atteinte)
  const xMax = useMemo(() => {
    let m = phrase.left - 10;
    return plume.map((p, f) => {
      if (f >= DEBUT) m = Math.max(m, p.x);
      return m;
    });
  }, [plume]);
  const revele = frame > FIN ? W : xMax[Math.min(frame, xMax.length - 1)] - 6;
  const opRemplissage = interpolate(frame, [DEBUT, FIN - 10, FIN + 8], [0.45, 0.8, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opTrait = interpolate(frame, [FIN, FIN + 14], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eclat = interpolate(frame, [FIN - 2, FIN + 4, FIN + 16], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoOp = interpolate(frame, [FIN + 6, FIN + 24], [0, 1], {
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
            <clipPath id="revelation">
              <rect x={0} y={0} width={Math.max(0, revele)} height={H} />
            </clipPath>
            <filter id="lueur" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation={3} />
            </filter>
          </defs>
          {/* remplissage doré, révélé derrière la plume */}
          <g clipPath="url(#revelation)" opacity={opRemplissage}>
            {phrase.paths.map((d, i) => (
              <path key={i} d={d} fill={OR} />
            ))}
          </g>
          {/* le fil doré trace les contours, trait après trait */}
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
          <Etincelles frame={frame} source={source} graine="plume" parImage={3} vie={14} echelle={0.8} />
          {pen && <Scintillement x={pen.x} y={pen.y} taille={26} opacite={1} rotation={frame * 8} />}
          {eclat > 0 && (
            <Scintillement x={phrase.right + 6} y={phrase.top + 20} taille={40} opacite={eclat} rotation={frame * 5} />
          )}
        </svg>
      </AbsoluteFill>
      <Img
        src={staticFile("logo-blanc.png")}
        style={{
          position: "absolute",
          width: 480,
          left: (W - 480) / 2,
          top: 900 + logoY,
          opacity: logoOp,
        }}
      />
    </AbsoluteFill>
  );
};
