import React from "react";
import { getInputProps } from "remotion";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

/* Teasing webinaire Location & gestion — vendredi 8 janvier 2027, 9 h – 10 h 30
   Face caméra de Loïc (montage resserré des prises IMG_6367 / IMG_6369), sous-titres incrustés, carton final.
   Charte GNI : bleu marine #2B4258, or #D9AE57 (accent rare), blanc ; Montserrat. */

export const GNI = { marine: "#2B4258", or: "#D9AE57", blanc: "#FFFFFF" };
const MONT = "Montserrat, 'Helvetica Neue', Arial, sans-serif";
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
import { SUBS, MONTAGE, MONTAGE_S } from "./subs";
import { G } from "../gShapes";

// Montage resserré (loic-montage.mp4, 29,2 s) : sourire de Loïc (IMG_6367, sans parole, son d'ambiance)
// puis prise IMG_6369 sans les blancs ni le passage hésitant. Voir MONTAGE dans subs.ts.
const AU_REVOIR = SUBS[SUBS.length - 1];          // dernière phrase : « Au revoir ! »
const CARTON_AT = AU_REVOIR.a - 0.09;            // entrée du carton final (sur « Au revoir »)
const VOIX_FIN = AU_REVOIR.b - 0.04;             // fin de la voix : la musique remonte
const CARTON_S = 4.5;
// musique choisie au rendu : --props='{"musique":"medias/webinaire/musique-alternative.mp3"}'
const MUSIQUE = (getInputProps() as { musique?: string }).musique ?? "medias/webinaire/musique-gni-instrumentale-2.mp3";
const VOIX_AT = 1.97;          // son de la prise coupé avant « Bonjour » (l'ouverture est en musique seule)

/* Musique GNI : pleine sur l'ouverture, baissée (≈ −18 dB) sous la voix de Loïc, remontée sur le carton, fondu de fin */
const musiqueVolume = (f: number) => {
  const t = f / FPS;
  const total = (CARTON_AT + CARTON_S);
  let g = 1;
  if (t >= 1.85 && t < 2.25) g = 1 - ((t - 1.85) / 0.4) * 0.86;
  else if (t >= 2.25 && t < VOIX_FIN) g = 0.14;
  else if (t >= VOIX_FIN && t < VOIX_FIN + 0.7) g = 0.14 + ((t - VOIX_FIN) / 0.7) * 0.86;
  const fin = interpolate(t, [total - 1.5, total], [1, 0], clamp);
  const debut = interpolate(t, [0, 0.3], [0, 1], clamp);
  return 0.62 * g * fin * debut;
};
export const WEBINAIRE_DURATION = Math.round((CARTON_AT + CARTON_S) * FPS);

/* Sous-titres au style habituel des vidéos GNI (cf. témoignage Alexandra) :
   Montserrat ExtraBold blanc, centré, ombre légère ; le mot prononcé est surligné d'un aplat or. */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cur = SUBS.find((s) => t >= s.a && t < s.b);
  if (!cur) return null;
  const local = frame - Math.round(cur.a * FPS);
  const p = spring({ frame: local, fps: FPS, config: { damping: 16, stiffness: 240, mass: 0.5 } });
  let active = -1;
  cur.w.forEach(([, s], i) => { if (t >= s - 0.04) active = i; });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1230, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 66,
      lineHeight: 1.38, wordSpacing: "0.04em", color: GNI.blanc, textShadow: "0 3px 10px rgba(0,0,0,0.45)",
      opacity: Math.min(1, local / 3 + 0.3), transform: `scale(${0.92 + 0.08 * p})` }}>
      {cur.w.map(([w], i) => (
        <React.Fragment key={i}>
          <span style={{ display: "inline-block", padding: "0 10px", margin: "0 -4px", borderRadius: 8,
            background: i === active ? GNI.or : "transparent" }}>{w}</span>
          {i < cur.w.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </div>
  );
};

/* Sigle G du nouveau logo (vectoriel) : G blanc, barre or */
const Sigle: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * (G.w / G.h)} height={size} viewBox={`0 0 ${G.w} ${G.h}`} style={{ overflow: "visible" }}>
    <path d={G.newPath} fill={GNI.blanc} />
    <path d={G.barPath} fill={GNI.or} />
  </svg>
);

/* Ouverture au style des autres vidéos GNI : voile marine en transparence sur la vidéo,
   sigle, titre centré, pastille date. Reste en surimpression au début de la prise principale puis s'efface. */
const TitreOuverture: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const r = (d: number) => spring({ frame: frame - d, fps: FPS, config: { damping: 20, stiffness: 140, mass: 0.7 } });
  // tout est lisible dès la 1re image (vignette WhatsApp) ; seul un léger glissement anime l'entrée
  const el = (d: number): React.CSSProperties => ({ opacity: 1, transform: `translateY(${(1 - r(d)) * 18}px)` });
  const out = interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const shadow = "0 3px 14px rgba(0,0,0,0.35)";
  return (
    <AbsoluteFill style={{ opacity: out, fontFamily: MONT, color: GNI.blanc, textAlign: "center" }}>
      {/* filtre bleu marine sur toute l'image */}
      <AbsoluteFill style={{ background: "rgba(43,66,88,0.62)" }} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ ...el(0) }}><Sigle size={104} /></div>
        <div style={{ fontWeight: 800, fontSize: 112, letterSpacing: "-0.02em", lineHeight: 1, marginTop: 34, textShadow: shadow, ...el(5) }}>Webinaire</div>
        <div style={{ fontWeight: 700, fontSize: 44, lineHeight: 1.25, marginTop: 22, textShadow: shadow, ...el(9) }}>
          Location &amp; gestion :<br />partageons nos bonnes pratiques
        </div>
        <Pastille style={{ marginTop: 34, ...el(14) }} />
      </div>
    </AbsoluteFill>
  );
};

/* Nom de l'intervenant */
const NameTag: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = spring({ frame, fps: FPS, config: { damping: 200 }, durationInFrames: 14 });
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 72, top: 1600, fontFamily: MONT, color: GNI.blanc, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "stretch", transform: `translateX(${(-1 + p - out) * 110}%)` }}>
        <div style={{ width: 10, background: GNI.or }} />
        <div style={{ background: GNI.marine, padding: "18px 32px 22px 26px" }}>
          <div style={{ fontWeight: 800, fontSize: 52, lineHeight: 1.1 }}>Loïc</div>
          <div style={{ fontWeight: 500, fontSize: 30, opacity: 0.9 }}>Conseiller · Groupe National Immobilier</div>
        </div>
      </div>
    </div>
  );
};

/* Pastille date (la « bulle »), commune à l'ouverture et à la fin */
const Pastille: React.FC<{ style?: React.CSSProperties; size?: number }> = ({ style, size = 36 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.4, padding: `${size / 3}px ${size * 0.85}px ${size * 0.4}px`, borderRadius: 999,
    background: "rgba(217,174,87,0.38)", border: `2px solid rgba(217,174,87,0.85)`, fontWeight: 700, fontSize: size, ...style }}>
    <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
    Vendredi 8 janvier · 9 h – 10 h 30
  </div>
);

/* Fin : même esprit que l'ouverture — filtre bleu sur Loïc, sigle, titre, bulle date qui « pop » */
const Carton: React.FC = () => {
  const frame = useCurrentFrame();
  const voile = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pop = (d: number) => spring({ frame: frame - d, fps: FPS, config: { damping: 11, stiffness: 170, mass: 0.6 } });
  const glisse = (d: number) => spring({ frame: frame - d, fps: FPS, config: { damping: 18, stiffness: 150, mass: 0.7 } });
  const el = (d: number): React.CSSProperties => ({ opacity: Math.min(1, glisse(d) * 1.5), transform: `translateY(${(1 - glisse(d)) * 50}px)` });
  const shadow = "0 3px 14px rgba(0,0,0,0.35)";
  // la bulle arrive en rebond puis « respire » doucement
  const pb = pop(16);
  const respire = frame > 40 ? 1 + 0.025 * Math.sin((frame - 40) / 7) : 1;
  return (
    <AbsoluteFill style={{ fontFamily: MONT, color: GNI.blanc, textAlign: "center" }}>
      <AbsoluteFill style={{ background: GNI.marine, opacity: 0.8 * voile }} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ opacity: Math.min(1, pop(2) * 2), transform: `scale(${0.4 + 0.6 * pop(2)})` }}><Sigle size={130} /></div>
        <div style={{ fontWeight: 800, fontSize: 130, letterSpacing: "-0.02em", lineHeight: 1, marginTop: 40, textShadow: shadow, ...el(7) }}>Webinaire</div>
        <div style={{ fontWeight: 700, fontSize: 54, lineHeight: 1.2, marginTop: 22, textShadow: shadow, ...el(11) }}>Location &amp; gestion</div>
        <div style={{ marginTop: 46, opacity: Math.min(1, pb * 2), transform: `scale(${(0.3 + 0.7 * pb) * respire})` }}><Pastille size={40} /></div>
      </div>
      <Img src={staticFile("medias/webinaire/nouveau-logo-blanc.png")}
        style={{ position: "absolute", left: 540 - 170, top: 1560, width: 340, ...el(24) }} />
    </AbsoluteFill>
  );
};

/* Vidéo montée : recadrage alterné à chaque coupe (plan large / plan serré) pour rendre les coupes franches et dynamiques */
const ZOOM: Record<string, [number, number]> = { intro: [1.04, 1.1], a: [1, 1.03], d: [1.13, 1.15], e: [1, 1.02] };
const Montage: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const seg = [...MONTAGE].reverse().find((m) => t >= m.at) ?? MONTAGE[0];
  const next = MONTAGE[MONTAGE.indexOf(seg) + 1];
  const end = next ? next.at : MONTAGE_S;
  const [z0, z1] = ZOOM[seg.zoom];
  const z = interpolate(t, [seg.at, end], [z0, z1], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 36%" }}>
      <OffthreadVideo src={staticFile("medias/webinaire/loic-montage.mp4")} volume={(f) => (f < VOIX_AT * FPS ? 0 : 1)} />
    </AbsoluteFill>
  );
};

export const Webinaire: React.FC = () => (
  <AbsoluteFill style={{ background: GNI.marine }}>
    <Audio src={staticFile(MUSIQUE)} volume={musiqueVolume} />
    <Sequence durationInFrames={Math.round(MONTAGE_S * FPS)}>
      <Montage />
    </Sequence>
    <Sequence from={Math.round(MONTAGE_S * FPS)}>
      <Freeze frame={Math.round(MONTAGE_S * FPS) - 2}><Montage /></Freeze>
    </Sequence>
    <Sequence durationInFrames={Math.round(4.7 * FPS)}><TitreOuverture /></Sequence>
    {/* sous-titres et nom au-dessus du filtre bleu de l'ouverture */}
    <Sequence durationInFrames={Math.round(CARTON_AT * FPS)}>
      <Captions />
      <Sequence from={Math.round(4.9 * FPS)} durationInFrames={Math.round(4.6 * FPS)}><NameTag /></Sequence>
    </Sequence>
    <Sequence from={Math.round(CARTON_AT * FPS)}><Carton /></Sequence>
  </AbsoluteFill>
);
