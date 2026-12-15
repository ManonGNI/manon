import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, Mot } from "./theme";

const ease = Easing.bezier(0.22, 1, 0.36, 1);

// Sous-titres synchronisés : texte blanc épais, surlignage or qui passe sous le mot prononcé.
// `offset` = temps (s) du fichier source au début de la séquence
// Sous-titres synchronisés : texte blanc épais, surlignage or qui passe sous le mot prononcé.
// `offset` = temps (s) du fichier source au début de la séquence
export const Captions: React.FC<{ items: Mot[][]; offset: number }> = ({ items, offset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = offset + frame / fps;
  const idx = items.findIndex((line, i) => {
    const next = items[i + 1];
    const lastEnd = line[line.length - 1][2];
    const end = next && next[0][1] - lastEnd < 0.6 ? next[0][1] : lastEnd + 0.3;
    return t >= line[0][1] - 0.05 && t < end;
  });
  if (idx < 0) return null;
  const line = items[idx];
  const appear = interpolate((t - line[0][1]) * fps, [-1.5, 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  // mot actif = dernier mot commencé ; le surlignage reste sur le dernier mot jusqu'à la ligne suivante
  let active = -1;
  line.forEach(([, s], i) => {
    if (t >= s - 0.03) active = i;
  });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 460 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          maxWidth: 940,
          rowGap: 6,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.15,
          letterSpacing: -0.5,
          color: C.blanc,
          textShadow: "0 2px 10px rgba(0, 0, 0, 0.55), 0 0 2px rgba(0, 0, 0, 0.35)",
          opacity: appear,
          transform: `translateY(${(1 - appear) * 12}px)`,
        }}
      >
        {line.map(([mot, s], i) => {
          const on = i === active;
          const p = on
            ? interpolate((t - s) * fps, [-1, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease })
            : 0;
          return (
            <span key={i} style={{ position: "relative", padding: "2px 12px 6px", margin: "0 1px", display: "inline-block", transform: `scale(${1 + 0.07 * p})` }}>
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  background: C.or,
                  borderRadius: 8,
                  transform: `scaleX(${p})`,
                  transformOrigin: "left center",
                  opacity: on ? 1 : 0,
                }}
              />
              <span style={{ position: "relative" }}>{mot}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

