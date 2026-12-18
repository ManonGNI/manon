import React from "react";
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { CAPTIONS } from "./captions";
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

// Sous-titres : bloc marine net, texte blanc fer à gauche
const SousTitres: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cap = CAPTIONS[id]?.find(([a, b]) => t >= a && t < b);
  if (!cap) return null;
  const local = f - Math.round(cap[0] * FPS);
  const y = interpolate(local, [0, 6], [18, 0], { ...clamp, easing: ease });
  const o = interpolate(local, [0, 4], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: MARGE, right: MARGE, top: 1240, display: "flex", justifyContent: "flex-start" }}>
      <div style={{
        background: MARINE, color: BLANC, fontFamily: FONT, fontWeight: 700, fontSize: 52, lineHeight: 1.22,
        padding: "22px 30px", maxWidth: 900, opacity: o, transform: `translateY(${y}px)`,
      }}>
        <Rich text={cap[2]} />
      </div>
    </div>
  );
};

// Nom en bas d'écran (sans titre inventé)
const Nom: React.FC<{ nom: string; role: string; from?: number; dur?: number }> = ({ nom, role, from = 8, dur = 110 }) => {
  const f = useCurrentFrame() - from;
  if (f < 0 || f > dur) return null;
  const inn = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(f, [dur - 10, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: MARGE, top: 260, opacity: out, transform: `translateX(${(1 - inn) * -40}px)` }}>
      <Trait delay={from} width={90} />
      <div style={{ marginTop: 18, background: BLANC, color: MARINE, fontFamily: FONT, fontWeight: 800, fontSize: 62, padding: "14px 26px", opacity: inn }}>{nom}</div>
      <div style={{ display: "inline-block", background: MARINE, color: BLANC, fontFamily: FONT, fontWeight: 500, fontSize: 34, padding: "12px 26px", opacity: inn }}>{role}</div>
    </div>
  );
};

// Petite étiquette de rubrique en haut d'écran (une seule fois)
const Rubrique: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  if (f > dur) return null;
  const inn = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(f, [dur - 10, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: MARGE, top: 250, opacity: inn * out }}>
      <Trait delay={4} width={90} />
      <div style={{ marginTop: 18, display: "inline-block", background: MARINE, padding: "22px 30px", color: BLANC, fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.05 }}><Rich text={text} /></div>
    </div>
  );
};

// ---------- Scènes ----------

const Ouverture: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const monte = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 22 });
  const descend = interpolate(f, [durationInFrames - 14, durationInFrames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const ligne = (d: number) => ({
    opacity: interpolate(f - d, [0, 10], [0, 1], clamp),
    transform: `translateY(${interpolate(f - d, [0, 14], [30, 0], { ...clamp, easing: ease })}px)`,
  });
  return (
    <AbsoluteFill>
      <Plan src="salle" volume={0.35} zoom={[1.08, 1]} />
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 0, height: 900, background: MARINE,
        transform: `translateY(${(1 - monte) * 900 + descend * 900}px)`,
        padding: `110px ${MARGE}px 0`, boxSizing: "border-box",
      }}>
        <div style={{ ...ligne(8), color: BLANC, fontFamily: FONT, fontWeight: 500, fontSize: 40, letterSpacing: 1 }}>Retour en images</div>
        <div style={{ marginTop: 34 }}><Trait delay={12} width={140} /></div>
        <div style={{ ...ligne(14), marginTop: 30, color: BLANC, fontFamily: FONT, fontWeight: 800, fontSize: 118, lineHeight: 0.98, letterSpacing: -2 }}>
          Conférence<br />Romain <span style={{ color: OR }}>Cartier</span>
        </div>
        <div style={{ ...ligne(24), marginTop: 46, color: BLANC, fontFamily: FONT, fontWeight: 500, fontSize: 36, lineHeight: 1.35, opacity: 0.9 * (ligne(24).opacity as number) }}>
          18 décembre 2026<br />Au siège du Groupe National Immobilier
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Interview: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => (
  <AbsoluteFill>
    <Plan src={id} zoom={[1.02, 1.07]} />
    <SousTitres id={id} />
    {children}
  </AbsoluteFill>
);

const Chapitre: React.FC = () => {
  const f = useCurrentFrame();
  const l = (d: number) => ({
    opacity: interpolate(f - d, [0, 10], [0, 1], clamp),
    transform: `translateY(${interpolate(f - d, [0, 14], [26, 0], { ...clamp, easing: ease })}px)`,
  });
  return (
    <AbsoluteFill>
      <Photo src="IMG_6346" from={30} to={36} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: MARINE, padding: `70px ${MARGE}px 150px` }}>
        <Trait delay={4} width={120} />
        <div style={{ ...l(6), marginTop: 30, color: BLANC, fontFamily: FONT, fontWeight: 800, fontSize: 78, lineHeight: 1.04, letterSpacing: -1 }}>
          15 conseils<br />pour faire de <span style={{ color: OR }}>2027</span><br />une année de réussite
        </div>
        <div style={{ ...l(16), marginTop: 28, color: BLANC, fontFamily: FONT, fontWeight: 500, fontSize: 38 }}>« Moins, mais mieux »</div>
      </div>
    </AbsoluteFill>
  );
};

const Convivialite: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={72}><Plan src="convivial-1" volume={0.3} /></Sequence>
    <Sequence from={72} durationInFrames={72}><Plan src="convivial-2" volume={0.3} /></Sequence>
    <Sequence from={144} durationInFrames={66}><Plan src="convivial-3" volume={0.3} /></Sequence>
    <Rubrique text={"Et un moment\nd'échange\nentre *agences*."} dur={205} />
  </AbsoluteFill>
);

const PlansDeCoupe: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={62}><Plan src="broll-1" volume={0.25} /></Sequence>
    <Sequence from={62} durationInFrames={46}><Photo src="IMG_6338" from={8} to={14} /></Sequence>
    <Sequence from={108} durationInFrames={62}><Plan src="broll-2" volume={0.25} /></Sequence>
    <Rubrique text={"Nos agences\nréunies\nau *siège*."} dur={165} />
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
  [330, <Interview id="romain-intro"><Nom nom="Romain Cartier" role="Conférencier invité" from={6} dur={130} /></Interview>],
  [96, <Chapitre />],
  [206, <Interview id="romain-scene" />],
  [170, <PlansDeCoupe />],
  [185, <Interview id="temoin-1"><Rubrique text={"Ce que nos agences\nen *retiennent*"} dur={80} /></Interview>],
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
