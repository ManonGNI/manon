import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

/* Teasing webinaire Location & gestion — vendredi 8 janvier 2027, 9 h – 10 h 30
   Face caméra de Loïc (prise IMG_6369, recadrée à 0,35 s), sous-titres incrustés, carton final.
   Charte GNI : bleu marine #2B4258, or #D9AE57 (accent rare), blanc ; Montserrat. */

export const GNI = { marine: "#2B4258", or: "#D9AE57", blanc: "#FFFFFF" };
const MONT = "Montserrat, 'Helvetica Neue', Arial, sans-serif";
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
import { SUBS } from "./subs";

const VIDEO_S = 35.1;          // durée de la prise montée
const CARTON_AT = 34.3;        // entrée du carton final (pendant « Au revoir »)
const CARTON_S = 4.7;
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
