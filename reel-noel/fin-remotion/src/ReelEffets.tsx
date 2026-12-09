import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, random, staticFile, useCurrentFrame } from "remotion";
import { NeigeSuivie } from "./NeigeSuivie";
import { H, OR, W } from "./theme";

// Proposition « effets de Noël » : le montage classique + touches discrètes
// (neige fine qui suit les personnes, bokeh doré flottant, halos de lumière dorée aux transitions clés, vignettage chaud)
export const FIN_RUSHS = 679; // début de la fin animée (22,63 s), qui garde ses propres effets
const HALOS = [0, 288, FIN_RUSHS]; // ouverture, boule rattrapée → l'équipe, sapin terminé → fin

const Bokeh: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / 30;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id="bokeh">
          <stop offset="0" stopColor="#F6DFA0" stopOpacity={0.9} />
          <stop offset="0.6" stopColor={OR} stopOpacity={0.45} />
          <stop offset="1" stopColor={OR} stopOpacity={0} />
        </radialGradient>
      </defs>
      {new Array(11).fill(0).map((_, i) => {
        const r = 34 + random(`br-${i}`) * 46;
        const x = random(`bx-${i}`) * W + 30 * Math.sin(t * 0.25 + i);
        const y = ((random(`by-${i}`) * (H + 300) - t * (14 + random(`bv-${i}`) * 16)) % (H + 300) + (H + 300)) % (H + 300) - 150;
        return <circle key={i} cx={x} cy={y} r={r} fill="url(#bokeh)" opacity={0.28 + random(`bo-${i}`) * 0.17} />;
      })}
    </svg>
  );
};

// halo de lumière dorée qui traverse l'image (effet « light leak »)
const Halo: React.FC<{ frame: number; centre: number }> = ({ frame, centre }) => {
  const d = frame - centre;
  if (d < -14 || d > 16) return null;
  const force = interpolate(d, [-14, 0, 16], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = interpolate(d, [-14, 16], [-200, W + 200]);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: force }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 760px 1500px at ${x}px 45%, rgba(246,223,160,0.95) 0%, rgba(217,174,87,0.55) 40%, rgba(217,174,87,0) 75%)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const ReelEffets: React.FC = () => {
  const frame = useCurrentFrame();
  // les effets s'effacent quand commence la fin animée
  const effets = interpolate(frame, [0, 10, FIN_RUSHS - 6, FIN_RUSHS + 8], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <OffthreadVideo src={staticFile("reel-classique.mp4")} muted style={{ width: W, height: H }} />
      {effets > 0 && (
        <AbsoluteFill style={{ opacity: effets }}>
          {/* vignettage chaud, très léger */}
          <AbsoluteFill
            style={{ background: "radial-gradient(ellipse 75% 65% at 50% 50%, rgba(43,30,10,0) 60%, rgba(43,30,10,0.32) 100%)" }}
          />
          <Bokeh frame={frame} />
          <AbsoluteFill style={{ opacity: 0.9 }}>
            <NeigeSuivie />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {HALOS.map((c) => (
        <Halo key={c} frame={frame} centre={c} />
      ))}
    </AbsoluteFill>
  );
};
