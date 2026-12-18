import React from "react";
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile,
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

// Plan vidéo plein cadre, léger zoom lent pour adoucir les plans fixes
const Plan: React.FC<{ src: string; volume?: number; zoom?: [number, number] }> = ({ src, volume = 1, zoom = [1, 1.06] }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], zoom);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: MARINE }}>
      <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} volume={volume} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})` }} />
    </AbsoluteFill>
  );
};

// Photo paysage recadrée en vertical, travelling horizontal
const Photo: React.FC<{ src: string; from: number; to: number }> = ({ src, from, to }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const x = interpolate(f, [0, durationInFrames], [from, to]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: MARINE }}>
      <Img src={staticFile(`photos/${src}.jpg`)} style={{ height: "100%", width: "auto", position: "absolute", left: 0, top: 0, transform: `translateX(-${x}%) scale(1.04)`, transformOrigin: "0 50%" }} />
    </AbsoluteFill>
  );
};

// Sous-titres au style habituel GNI : capitales Montserrat très grasses, blanc contouré, mot prononcé en or
type Mot = [number, number, string];
const SousTitres: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const chunks: Mot[][] = (MOTS as Record<string, Mot[][]>)[id] ?? [];
  const idx = chunks.findIndex((c, i) => {
    const debut = c[0][0];
    const fin = i + 1 < chunks.length ? chunks[i + 1][0][0] : c[c.length - 1][1] + 0.5;
    return t >= debut && t < fin;
  });
  if (idx < 0) return null;
  const c = chunks[idx];
  const local = f - Math.round(c[0][0] * FPS);
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 220 }, durationInFrames: 10 });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1540, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 20, rowGap: 0, transform: `scale(${0.86 + 0.14 * pop})` }}>
      {c.map(([ws], k) => {
        const next = k + 1 < c.length ? c[k + 1][0] : c[k][1] + 0.5;
        const actif = t >= ws && t < next;
        const visible = true;
        return (
          <span key={k} style={{
            fontFamily: FONT, fontWeight: 800, fontSize: 76, lineHeight: 1.12, textTransform: "uppercase",
            color: actif ? OR : BLANC, opacity: visible ? 1 : 0,
            WebkitTextStroke: "10px #15212C", paintOrder: "stroke fill",
            textShadow: "0 6px 16px rgba(0,0,0,.45)",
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
    <div style={{ position: "absolute", left: MARGE, top: 1250, opacity: out * inn, transform: `translateX(${(1 - inn) * -40}px)` }}>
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

const Interview: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => (
  <AbsoluteFill>
    <Plan src={id} zoom={[1.02, 1.07]} />
    <SousTitres id={id} />
    {children}
  </AbsoluteFill>
);

const Chapitre: React.FC = () => (
  <AbsoluteFill>
    <Photo src="IMG_6346" from={30} to={36} />
    <Titre label="La conférence" titre={"15 conseils\npour faire de *2027*\nune année\nde réussite"} sous="« Moins, mais mieux »" dur={96} filtre={0.5} taille={88} />
  </AbsoluteFill>
);

const Convivialite: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={72}><Plan src="convivial-1" volume={0.3} /></Sequence>
    <Sequence from={72} durationInFrames={72}><Plan src="convivial-2" volume={0.3} /></Sequence>
    <Sequence from={144} durationInFrames={66}><Plan src="convivial-3" volume={0.3} /></Sequence>
    <Titre label="Et pour finir" titre={"Un moment\nd'échange\nentre *agences*"} dur={150} filtre={0.45} taille={96} />
  </AbsoluteFill>
);

const PlansDeCoupe: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={62}><Plan src="broll-1" volume={0.25} /></Sequence>
    <Sequence from={62} durationInFrames={46}><Photo src="IMG_6338" from={8} to={14} /></Sequence>
    <Sequence from={108} durationInFrames={62}><Plan src="broll-2" volume={0.25} /></Sequence>
    <Titre label="Au siège" titre={"Nos agences\n*réunies*"} dur={100} filtre={0.45} taille={104} />
    <Sequence from={108}><Titre label="Témoignages" titre={"Ce que nos\nagences en\n*retiennent*"} dur={62} filtre={0.5} taille={96} /></Sequence>
  </AbsoluteFill>
);

const Fin: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 200 }, durationInFrames: 26 });
  const l = (d: number) => ({ opacity: interpolate(f - d, [0, 12], [0, 1], clamp), transform: `translateY(${interpolate(f - d, [0, 16], [24, 0], { ...clamp, easing: ease })}px)` });
  return (
    <AbsoluteFill style={{ background: MARINE, padding: `0 ${MARGE}px`, justifyContent: "center" }}>
      <Img src={staticFile("logo/nouveau-logo-blanc.png")} style={{ width: 620, opacity: s, transform: `translateY(${(1 - s) * 30}px)`, marginLeft: -6 }} />
      <div style={{ ...l(22), marginTop: 110, color: BLANC, fontFamily: FONT, fontWeight: 700, fontSize: 54, lineHeight: 1.18 }}>
        Merci à toutes les agences présentes et à Romain Cartier.
      </div>
      <div style={{ ...l(34), marginTop: 46, color: OR, fontFamily: FONT, fontWeight: 500, fontSize: 36 }}>groupenationalimmobilier.fr</div>
    </AbsoluteFill>
  );
};

// ---------- Montage ----------

type Bloc = [number, React.ReactNode];
const BLOCS: Bloc[] = [
  [118, <Ouverture />],
  [330, <Interview id="romain-intro"><Nom prenom="Romain" nom="Cartier" role="Conférencier invité" from={6} dur={130} /></Interview>],
  [96, <Chapitre />],
  [206, <Interview id="romain-scene" />],
  [170, <PlansDeCoupe />],
  [185, <Interview id="temoin-1" />],
  [120, <Interview id="temoin-2a" />],
  [162, <Interview id="temoin-2b" />],
  [207, <Interview id="temoin-3" />],
  [187, <Interview id="temoin-4" />],
  [110, <Interview id="temoin-5a" />],
  [117, <Interview id="temoin-5b" />],
  [210, <Convivialite />],
  [165, <Fin />],
];
export const DURATION = BLOCS.reduce((a, [d]) => a + d, 0);

export const Reel: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{ background: MARINE, whiteSpace: "pre-line" }}>
      {BLOCS.map(([d, node], i) => {
        const from = t;
        t += d;
        return <Sequence key={i} from={from} durationInFrames={d}>{node}</Sequence>;
      })}
    </AbsoluteFill>
  );
};
