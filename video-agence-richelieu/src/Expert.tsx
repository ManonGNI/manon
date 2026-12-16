import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MEDIA } from "./theme";
import { SIGLE } from "./sigle";

// Éléments propres à la rubrique « Parole d'expert », dans les codes de la vidéo publiée
// (carte « Question », fiches profil, écran de fin partenaire).

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const MARINE_FONCE = "#1B2C42";
const OMBRE_TEXTE = "0 2px 10px rgba(0,0,0,0.45)";

const usePop = (delai = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delai, fps, config: { damping: 13, stiffness: 190, mass: 0.6 } });
};
const useSortie = (duration: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [duration - 8, duration], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
};

// ---------- Carte « Question » : plein écran marine dégradé, grand G en filigrane ----------
export const CarteQuestion: React.FC<{ numero?: number; question: string; mention: string; duration: number }> = ({
  numero,
  question,
  mention,
  duration,
}) => {
  const frame = useCurrentFrame();
  const entree = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: ease });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  const t = (d: number): React.CSSProperties => {
    const p = interpolate(frame, [d, d + 14], [0, 1], { ...clamp, easing: ease });
    return { opacity: p, transform: `translateY(${(1 - p) * 26}px)` };
  };
  const filet = interpolate(frame, [6, 22], [0, 1], { ...clamp, easing: ease });
  const derive = interpolate(frame, [0, duration], [0, -30]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(entree, sortie), background: `linear-gradient(160deg, ${C.marine} 0%, ${MARINE_FONCE} 100%)` }}>
      <svg
        viewBox={`0 0 ${SIGLE.w} ${SIGLE.h}`}
        width={1150}
        height={(1150 * SIGLE.h) / SIGLE.w}
        style={{ position: "absolute", left: 330, top: 760 + derive, opacity: 0.07 }}
      >
        <path d={SIGLE.gPath} fill={C.blanc} />
        <path d={SIGLE.barPath} fill={C.blanc} />
      </svg>
      <div style={{ position: "absolute", left: 96, right: 96, top: 700, fontFamily: FONT, color: C.blanc }}>
        <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: 6, color: C.or, textTransform: "uppercase", ...t(2) }}>
          {numero ? `Question ${numero}` : "Question"}
        </div>
        <div style={{ width: 120 * filet, height: 6, background: C.or, marginTop: 16, marginBottom: 40 }} />
        <div style={{ fontWeight: 800, fontSize: 80, lineHeight: 1.12, letterSpacing: -1, ...t(8) }}>{question}</div>
        <div style={{ display: "flex", gap: 18, marginTop: 44, ...t(16) }}>
          <div style={{ width: 4, background: C.or }} />
          <div style={{ fontWeight: 500, fontSize: 30, lineHeight: 1.35, opacity: 0.9 }}>{mention}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Fiche profil : surtitre blanc, mot-clé en pastille or, précision en pastille marine (+ étiquettes) ----------
export const FicheProfil: React.FC<{
  surtitre: string;
  titre: string;
  precision?: string;
  etiquettes?: [string, number][];
  duration: number;
  top?: number;
}> = ({ surtitre, titre, precision, etiquettes = [], duration, top = 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p0 = usePop(0);
  const p1 = usePop(5);
  const p2 = usePop(11);
  const s = useSortie(duration);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - s }}>
      <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 40,
            letterSpacing: 3,
            color: C.blanc,
            textTransform: "uppercase",
            textShadow: OMBRE_TEXTE,
            transform: `scale(${Math.max(0, p0)})`,
          }}
        >
          {surtitre}
        </div>
        <div
          style={{
            transform: `scale(${Math.max(0, p1)})`,
            background: C.or,
            borderRadius: 16,
            padding: "4px 28px 10px",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 70,
            lineHeight: 1.1,
            color: C.marine,
            boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
            textAlign: "center",
          }}
        >
          {titre}
        </div>
        {precision ? (
          <div
            style={{
              transform: `scale(${Math.max(0, p2)})`,
              background: C.marine,
              borderRadius: 12,
              padding: "8px 22px 10px",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 32,
              color: C.blanc,
              textTransform: "uppercase",
              letterSpacing: 0.5,
              boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
            }}
          >
            {precision}
          </div>
        ) : null}
        {etiquettes.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 4 }}>
            {etiquettes.map(([e, d], i) => {
              const p = spring({ frame: frame - d, fps, config: { damping: 13, stiffness: 200, mass: 0.5 } });
              return (
                <div key={i} style={{ display: "flex", transform: `scale(${Math.max(0, p)})`, boxShadow: "0 6px 16px rgba(0,0,0,0.25)", borderRadius: 10, overflow: "hidden" }}>
                  <div style={{ width: 7, background: C.or }} />
                  <div style={{ background: C.marine, padding: "8px 20px 10px 16px", fontFamily: FONT, fontWeight: 700, fontSize: 34, color: C.blanc }}>{e}</div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Écran de fin « Agence partenaire » : logo GNI blanc, nom de l'agence en capitales, ville, signature manuscrite ----------
export const FinPartenaire: React.FC<{ photo: string; video?: React.ReactNode; agence: string[]; ville: string; signature: string; fondu?: number }> = ({
  photo,
  video,
  agence,
  ville,
  signature,
  fondu = 20,
}) => {
  const frame = useCurrentFrame();
  const fond = interpolate(frame, [0, fondu], [0, 1], { ...clamp, easing: ease });
  const t = (d: number): React.CSSProperties => {
    const p = interpolate(frame, [d, d + 14], [0, 1], { ...clamp, easing: ease });
    return { opacity: p, transform: `translateY(${(1 - p) * 22}px)` };
  };
  const filet = interpolate(frame, [24, 42], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: fond, background: C.marine }}>
      {video ? (
        <AbsoluteFill style={{ opacity: 0.32 }}>{video}</AbsoluteFill>
      ) : (
      <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.2, filter: "grayscale(0.3)", transform: `scale(${1.05 + 0.03 * fond})` }} />
      )}
      <AbsoluteFill style={{ background: "rgba(43,66,88,0.55)" }} />
      <Img src={MEDIA.logoBlanc} style={{ position: "absolute", top: 230, left: 340, width: 400, ...t(4) }} />
      <div style={{ position: "absolute", top: 680, left: 80, right: 80, textAlign: "center", fontFamily: FONT, color: C.blanc }}>
        <div style={{ fontWeight: 700, fontSize: 34, letterSpacing: 8, color: C.or, textTransform: "uppercase", ...t(8) }}>Agence partenaire</div>
        <div style={{ marginTop: 56, ...t(14) }}>
          {agence.map((l) => (
            <div key={l} style={{ fontWeight: 800, fontSize: 92, letterSpacing: 3, lineHeight: 1.06, textTransform: "uppercase" }}>
              {l}
            </div>
          ))}
          <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: 6, marginTop: 22, textTransform: "uppercase", opacity: 0.92 }}>— {ville} —</div>
        </div>
        <div style={{ width: 380 * filet, height: 4, background: C.or, margin: "46px auto 30px" }} />
        <div style={{ fontFamily: "Allison, cursive", fontSize: 120, lineHeight: 0.9, color: C.or, ...t(22) }}>{signature}</div>
      </div>
    </AbsoluteFill>
  );
};
