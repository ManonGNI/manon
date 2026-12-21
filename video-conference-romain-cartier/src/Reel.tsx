import React from "react";
import {
  Audio,   AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import MOTS from "./mots.json";
import { BLANC, FONT, FPS, MARINE, OR } from "./theme";

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MARGE = 84;

// « *mot* » = mot en or (accent rare)
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((p, i) =>
      p.startsWith("*") ? <span key={i} style={{ color: OR }}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>,
    )}
  </>
);

// Trait or du « G » : la signature graphique GNI
const Trait: React.FC<{ delay?: number; width?: number }> = ({ delay = 0, width = 120 }) => {
  const f = useCurrentFrame();
  const w = interpolate(f - delay, [0, 14], [0, width], { ...clamp, easing: ease });
  return <div style={{ width: w, height: 12, borderRadius: 6, background: OR }} />;
};

// Plan vidéo plein cadre : léger « punch-in » à chaque coupe puis lente dérive, pour un rythme réseaux sociaux
const Plan: React.FC<{ src: string; volume?: number; zoom?: [number, number] }> = ({ src, volume = 1, zoom = [1, 1.06] }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const derive = interpolate(f, [0, durationInFrames], zoom);
  const punch = interpolate(f, [0, 9], [1.1, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: MARINE }}>
      <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} volume={volume} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${derive * punch})` }} />
    </AbsoluteFill>
  );
};

// Sous-titres : phrase en Montserrat ExtraBold blanc, ombre douce ; le mot prononcé passe sur une pastille or
type Mot = [number, number, string];
const SousTitres: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const chunks: Mot[][] = (MOTS as Record<string, Mot[][]>)[id] ?? [];
  const idx = chunks.findIndex((c, i) => {
    const fin = i + 1 < chunks.length ? chunks[i + 1][0][0] : c[c.length - 1][1] + 0.5;
    return t >= c[0][0] - 0.05 && t < fin;
  });
  if (idx < 0) return null;
  const c = chunks[idx];
  const local = f - Math.round(c[0][0] * FPS);
  const pop = spring({ frame: local, fps, config: { damping: 15, stiffness: 240 }, durationInFrames: 10 });
  return (
    <div style={{
      position: "absolute", left: 50, right: 50, top: 1430, display: "flex", justifyContent: "center", flexWrap: "wrap",
      columnGap: 4, rowGap: 6, opacity: Math.min(1, pop * 1.4), transform: `translateY(${(1 - pop) * 24}px) scale(${0.92 + 0.08 * pop})`,
    }}>
      {c.map(([ws], k) => {
        const next = k + 1 < c.length ? c[k + 1][0] : c[k][1] + 0.5;
        const actif = t >= ws && t < next;
        const on = actif ? spring({ frame: f - Math.round(ws * FPS), fps, config: { damping: 18, stiffness: 300 }, durationInFrames: 6 }) : 0;
        return (
          <span key={k} style={{
            fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.18, color: BLANC,
            padding: "0 12px", borderRadius: 12,
            background: actif ? `rgba(217, 174, 87, ${0.6 + 0.4 * on})` : "transparent",
            transform: `scale(${actif ? 1 + 0.06 * on : 1})`,
            textShadow: actif ? "none" : "0 3px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.4)",
            boxShadow: actif ? "0 6px 18px rgba(0,0,0,.25)" : "none",
          }}>{c[k][2]}</span>
        );
      })}
    </div>
  );
};

// Bandeau nom au style habituel : Prénom en blanc, NOM en or capitales, fonction en dessous
const Nom: React.FC<{ prenom: string; nom: string; role: string; from?: number; dur?: number }> = ({ prenom, nom, role, from = 8, dur = 110 }) => {
  const f = useCurrentFrame() - from;
  if (f < 0 || f > dur) return null;
  const inn = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(f, [dur - 10, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: MARGE, top: 300, opacity: out * inn, transform: `translateX(${(1 - inn) * -40}px)` }}>
      <div style={{ display: "inline-block", background: MARINE, padding: "14px 30px 16px", borderLeft: `8px solid ${OR}` }}>
        <div style={{ color: BLANC, fontFamily: FONT, fontWeight: 500, fontSize: 40, lineHeight: 1.1 }}>{prenom}</div>
        <div style={{ color: OR, fontFamily: FONT, fontWeight: 800, fontSize: 62, lineHeight: 1.05, textTransform: "uppercase" }}>{nom}</div>
      </div>
      <div />
      <div style={{ display: "inline-block", marginTop: 8, background: BLANC, color: MARINE, fontFamily: FONT, fontWeight: 700, fontSize: 26, letterSpacing: 1, padding: "8px 16px", textTransform: "uppercase" }}>{role}</div>
    </div>
  );
};

// Titre sur léger filtre bleu transparent (charte marine)
const Titre: React.FC<{ label: string; titre: string; sous?: string; dur: number; filtre?: number; taille?: number }> = ({ label, titre, sous, dur, filtre = 0.55, taille = 112 }) => {
  const f = useCurrentFrame();
  const fondu = interpolate(f, [0, 8, dur - 10, dur], [0, 1, 1, 0], clamp);
  const l = (d: number) => ({
    opacity: interpolate(f - d, [0, 10], [0, 1], clamp) * interpolate(f, [dur - 10, dur], [1, 0], clamp),
    transform: `translateY(${interpolate(f - d, [0, 14], [30, 0], { ...clamp, easing: ease })}px)`,
  });
  if (f > dur) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(43, 66, 88, ${filtre})`, opacity: fondu }} />
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${MARGE}px` }}>
        <div style={{ ...l(4), color: OR, fontFamily: FONT, fontWeight: 700, fontSize: 38, letterSpacing: 8, textTransform: "uppercase" }}>{label}</div>
        <div style={{ ...l(8), marginTop: 18, color: BLANC, fontFamily: FONT, fontWeight: 800, fontSize: taille, lineHeight: 1.02, letterSpacing: -1, textShadow: "0 4px 24px rgba(0,0,0,.25)" }}><Rich text={titre} /></div>
        {sous && <div style={{ ...l(16), marginTop: 30, color: BLANC, fontFamily: FONT, fontWeight: 500, fontSize: 38, lineHeight: 1.35 }}>{sous}</div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Scènes ----------

const Ouverture: React.FC = () => (
  <AbsoluteFill>
    <Plan src="salle" volume={0.35} zoom={[1.08, 1]} />
    <Titre label="Retour en images" titre={"Conférence\nRomain *Cartier*"} sous={"18 décembre 2026\nAu siège du Groupe National Immobilier"} dur={118} filtre={0.55} taille={116} />
  </AbsoluteFill>
);

const Interview: React.FC<{ id: string; serre?: boolean; children?: React.ReactNode }> = ({ id, serre, children }) => (
  <AbsoluteFill>
    <Plan src={id} zoom={serre ? [1.18, 1.24] : [1.02, 1.07]} />
    <SousTitres id={id} />
    {children}
  </AbsoluteFill>
);

const Chapitre: React.FC = () => (
  <AbsoluteFill>
    <Plan src="chapitre" volume={0.15} zoom={[1.04, 1.12]} />
    <Titre label="Retour en images" titre={"15 conseils\npour faire de *2027*\nune année\nde réussite"} sous="« Moins, mais mieux »" dur={96} filtre={0.5} taille={88} />
  </AbsoluteFill>
);

const Convivialite: React.FC = () => (
  <AbsoluteFill>
    <Plan src="convivial-1" volume={0.3} />
  </AbsoluteFill>
);

const PlansDeCoupe: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={40}><Plan src="broll-1" volume={0.25} /></Sequence>
    <Sequence from={40} durationInFrames={40}><Plan src="broll-salle" volume={0.25} /></Sequence>
    <Sequence from={80} durationInFrames={45}><Plan src="broll-4" volume={0.25} /></Sequence>
    <Sequence from={125} durationInFrames={45}><Plan src="broll-2" volume={0.25} /></Sequence>
    <Titre label="Au siège" titre={"Une matinée\nde *formation*"} dur={95} filtre={0.45} taille={104} />
    <Sequence from={105}><Titre label="Témoignages" titre={"Ce que nos\nagences en\n*retiennent*"} dur={65} filtre={0.5} taille={96} /></Sequence>
  </AbsoluteFill>
);

// Fin chaleureuse : le buffet continue de défiler (léger ralenti), logo et remerciement posés en bas sur un dégradé sombre discret
const Fin: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const derive = interpolate(f, [0, durationInFrames], [1.02, 1.12]);
  const voile = interpolate(f, [30, 55], [0, 1], { ...clamp, easing: ease });
  const s = spring({ frame: f - 40, fps, config: { damping: 200 }, durationInFrames: 24 });
  const l = (d: number) => ({ opacity: interpolate(f - d, [0, 12], [0, 1], clamp), transform: `translateY(${interpolate(f - d, [0, 16], [24, 0], { ...clamp, easing: ease })}px)` });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("clips/convivial-1.mp4")} playbackRate={0.8} volume={0.3} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${derive})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(10,16,22,.78) 0%, rgba(10,16,22,.55) 38%, rgba(10,16,22,0) 62%)", opacity: voile }} />
      <AbsoluteFill style={{ padding: `0 ${MARGE}px 190px`, justifyContent: "flex-end" }}>
        <Img src={staticFile("logo/nouveau-logo-blanc.png")} style={{ width: 470, opacity: s, transform: `translateY(${(1 - s) * 30}px)`, marginLeft: -4 }} />
        <div style={{ ...l(56), marginTop: 60, color: BLANC, fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1.2 }}>
          Merci à toutes les agences présentes et à Romain Cartier.
        </div>
        <div style={{ ...l(68), marginTop: 30, color: OR, fontFamily: FONT, fontWeight: 600, fontSize: 36 }}>groupenationalimmobilier.fr</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Montage ----------

type Bloc = [number, React.ReactNode];
// Extraits de la salle, sans texte : peu de plans, tous différents (vue d'ensemble, Romain sur scène, public de près),
// répartis entre les témoignages pour éviter l'effet répétitif. Son d'ambiance discret, voix de la salle coupée.
const Extraits: React.FC<{ plans: [string, number, number][] }> = ({ plans }) => {
  let t = 0;
  return (
    <AbsoluteFill>
      {plans.map(([src, d, v], i) => {
        const from = t;
        t += d;
        return <Sequence key={i} from={from} durationInFrames={d}><Plan src={src} volume={v} zoom={[1.02, 1.1]} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
const OUVERTURE_SALLE: [string, number, number][] = [["salle", 66, 0.25], ["romain-scene", 66, 0]];

const BLOCS: Bloc[] = [
  [423, <Interview id="romain-intro"><Nom prenom="Romain" nom="Cartier" role="Conférencier" from={6} dur={130} /></Interview>],
  [132, <Extraits plans={OUVERTURE_SALLE} />],
  [185, <Interview id="temoin-1" />],
  [120, <Interview id="temoin-2a" />],
  [162, <Interview id="temoin-2b" serre />],
  [60, <Plan src="broll-2" volume={0.25} zoom={[1.02, 1.1]} />],
  [207, <Interview id="temoin-3" />],
  [187, <Interview id="temoin-4" />],
  [54, <Plan src="chapitre" volume={0} zoom={[1.02, 1.1]} />],
  [67, <Interview id="temoin-5a" />],
  [158, <Fin />],
];
export const DURATION = BLOCS.reduce((a, [d]) => a + d, 0);

// Musique (piste Adobe du Drive) : volume réduit pendant les prises de parole, remonté sur les plans de salle et la fin
const MUSIQUE_PLEINE = 0.3;
const MUSIQUE_PAROLE = 0.06;
const RAMPE = 10;
const PAROLES: [number, number][] = (() => {
  const r: [number, number][] = [];
  let t = 0;
  for (const [d, node] of BLOCS) {
    if (React.isValidElement(node) && node.type === Interview) r.push([t, t + d]);
    t += d;
  }
  return r;
})();
const volumeMusique = (f: number) => {
  // distance à la parole la plus proche -> rampe douce
  let v = MUSIQUE_PLEINE;
  for (const [a, b] of PAROLES) {
    const k = f < a ? interpolate(f, [a - RAMPE, a], [0, 1], clamp) : f > b ? interpolate(f, [b, b + RAMPE], [1, 0], clamp) : 1;
    v = Math.min(v, MUSIQUE_PLEINE - (MUSIQUE_PLEINE - MUSIQUE_PAROLE) * k);
  }
  const fin = interpolate(f, [DURATION - 45, DURATION - 2], [1, 0], clamp);
  return v * fin;
};

export const Reel: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{ background: MARINE, whiteSpace: "pre-line" }}>
      {BLOCS.map(([d, node], i) => {
        const from = t;
        t += d;
        return <Sequence key={i} from={from} durationInFrames={d}>{node}</Sequence>;
      })}
      <Audio src={staticFile("musique/musique-adobe-6.m4a")} volume={volumeMusique} />
    </AbsoluteFill>
  );
};
