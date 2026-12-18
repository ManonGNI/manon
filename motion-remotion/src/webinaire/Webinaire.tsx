import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

/* Teasing webinaire Location & gestion — vendredi 8 janvier 2027, 9 h – 10 h 30
   Face caméra de Loïc (prise IMG_6369, recadrée à 0,35 s), sous-titres incrustés, carton final.
   Charte GNI : bleu marine #2B4258, or #D9AE57 (accent rare), blanc ; Montserrat. */

export const GNI = { marine: "#2B4258", or: "#D9AE57", blanc: "#FFFFFF" };
const MONT = "Montserrat, 'Helvetica Neue', Arial, sans-serif";
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const VIDEO_S = 35.1;          // durée de la prise montée
const CARTON_AT = 34.3;        // entrée du carton final (pendant « Au revoir »)
const CARTON_S = 4.7;
export const WEBINAIRE_DURATION = Math.round((CARTON_AT + CARTON_S) * FPS);

// Sous-titres : [début s, fin s, texte] — temps de la vidéo montée ; *mot* = en or
const OFFSET = 0.35;
const RAW: [number, number, string][] = [
  [0.55, 1.68, "Bonjour à tous et à toutes,"],
  [1.68, 2.68, "j’espère que vous allez bien,"],
  [2.68, 4.6, "je vous souhaite une très belle année 2027."],
  [4.7, 5.7, "À cette occasion,"],
  [5.7, 7.45, "*vendredi 8*, on organise"],
  [7.45, 8.5, "un temps d’échange avec toutes"],
  [8.5, 10.3, "les agences du Groupe National Immobilier"],
  [10.3, 12.1, "qui pratiquent la *gestion* et la *location*,"],
  [12.1, 13.4, "tout simplement pour vous donner"],
  [13.4, 15.2, "les bonnes pratiques ensemble,"],
  [15.2, 16.4, "les bons tips"],
  [16.4, 18.5, "et pouvoir mieux gérer vos agences"],
  [18.5, 20.3, "et ainsi…"],
  [20.3, 22.6, "répartir l’ensemble de vos services."],
  [23.1, 24.9, "Tous ensemble pour cette réunion"],
  [24.9, 25.8, "*vendredi 8*"],
  [25.8, 27.65, "de *9 h à 10 h 30*."],
  [27.75, 28.9, "Venez nombreux !"],
  [28.9, 30.0, "C’est libre,"],
  [30.0, 31.7, "et c’est tout simplement pour"],
  [31.7, 33.5, "les agences du Groupe National Immobilier."],
  [33.5, 34.5, "Je vous dis à vendredi."],
];
const SUBS = RAW.map(([a, b, t]) => [a - OFFSET, b - OFFSET, t] as const);

/* Texte avec mots en or (*…*) */
const Rich: React.FC<{ text: string }> = ({ text }) => {
  let gold = false;
  return (
    <>
      {text.split(" ").map((w, i, arr) => {
        if (w.startsWith("*")) gold = true;
        const isGold = gold;
        if (w.replace(/[,.!…]+$/, "").endsWith("*")) gold = false;
        return (
          <React.Fragment key={i}>
            <span style={{ color: isGold ? GNI.or : undefined }}>{w.replace(/\*/g, "")}</span>
            {i < arr.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

/* Sous-titres : lignes sur aplat marine, fer à gauche, apparition par ressort */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cur = SUBS.find(([a, b]) => t >= a && t < b);
  if (!cur) return null;
  const local = frame - Math.round(cur[0] * FPS);
  const p = spring({ frame: local, fps: FPS, config: { damping: 18, stiffness: 220, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: 72, right: 110, top: 1250, fontFamily: MONT, fontWeight: 800, fontSize: 62, lineHeight: 1.32, color: GNI.blanc,
      opacity: Math.min(1, local / 3 + 0.2), transform: `translateY(${(1 - p) * 26}px)` }}>
      <span style={{ background: GNI.marine, padding: "4px 22px 8px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
        <Rich text={cur[2]} />
      </span>
    </div>
  );
};

/* Bandeau titre : grand pendant 4 s (sert aussi de vignette WhatsApp), puis se resserre en en-tête compact */
const TitleBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [4 * FPS, 4 * FPS + 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const trait = interpolate(frame, [0, 14], [0.35, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, top: 120, transformOrigin: "0 0", transform: `scale(${1 - 0.3 * k})`, fontFamily: MONT, color: GNI.blanc }}>
      <div style={{ background: GNI.marine, padding: "46px 64px 50px 72px", width: 800 }}>
        <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: "0.22em", opacity: 0.8 }}>WEBINAIRE</div>
        <div style={{ width: 120 * trait, height: 8, background: GNI.or, margin: "22px 0 26px", borderRadius: 4 }} />
        <div style={{ fontWeight: 800, fontSize: 96, lineHeight: 0.98, letterSpacing: "-0.02em" }}>Location<br />&amp; gestion</div>
        <div style={{ fontWeight: 500, fontSize: 36, marginTop: 30, lineHeight: 1.3 }}>
          Vendredi <b style={{ fontWeight: 800 }}>8 janvier</b> · 9 h – 10 h 30
        </div>
      </div>
    </div>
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

/* Carton final */
const Carton: React.FC = () => {
  const frame = useCurrentFrame();
  const up = spring({ frame, fps: FPS, config: { damping: 200 }, durationInFrames: 18 });
  const r = (d: number) => spring({ frame: frame - d, fps: FPS, config: { damping: 20, stiffness: 150, mass: 0.7 } });
  const line = (d: number): React.CSSProperties => ({ opacity: Math.min(1, r(d) * 1.4), transform: `translateY(${(1 - r(d)) * 40}px)` });
  return (
    <AbsoluteFill style={{ background: GNI.marine, transform: `translateY(${(1 - up) * 100}%)`, fontFamily: MONT, color: GNI.blanc }}>
      <Img src={staticFile("medias/webinaire/nouveau-logo-blanc.png")} style={{ position: "absolute", left: 62, top: 150, width: 470, ...line(8) }} />
      <div style={{ position: "absolute", left: 100, top: 640 }}>
        <div style={{ fontWeight: 700, fontSize: 30, letterSpacing: "0.22em", opacity: 0.8, ...line(12) }}>WEBINAIRE</div>
        <div style={{ fontWeight: 800, fontSize: 124, lineHeight: 0.98, letterSpacing: "-0.025em", marginTop: 24, ...line(15) }}>Location<br />&amp; gestion</div>
        <div style={{ width: 140 * r(22), height: 10, background: GNI.or, margin: "56px 0 50px", borderRadius: 5 }} />
        <div style={{ fontWeight: 800, fontSize: 84, lineHeight: 1.05, letterSpacing: "-0.02em", ...line(24) }}>
          Vendredi<br /><span style={{ color: GNI.or }}>8 janvier 2027</span>
        </div>
        <div style={{ fontWeight: 500, fontSize: 60, marginTop: 22, ...line(28) }}>9 h 00 – 10 h 30</div>
        <div style={{ fontWeight: 500, fontSize: 34, lineHeight: 1.35, marginTop: 70, opacity: 0.9, width: 820, ...line(34) }}>
          Réservé aux agences du Groupe National Immobilier qui font de la location et de la gestion.
        </div>
        <div style={{ fontWeight: 800, fontSize: 40, marginTop: 40, ...line(40) }}>Notez la date !</div>
      </div>
    </AbsoluteFill>
  );
};

export const Webinaire: React.FC = () => (
  <AbsoluteFill style={{ background: GNI.marine }}>
    <Sequence durationInFrames={Math.round(VIDEO_S * FPS)}>
      <OffthreadVideo src={staticFile("medias/webinaire/loic.mp4")} />
      <Captions />
      <TitleBlock />
      <Sequence from={Math.round(1.0 * FPS)} durationInFrames={Math.round(5.5 * FPS)}><NameTag /></Sequence>
    </Sequence>
    <Sequence from={Math.round(CARTON_AT * FPS)}><Carton /></Sequence>
  </AbsoluteFill>
);
