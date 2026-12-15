import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";
import { SIGLE } from "./sigle";

// Formats « Le dico de l'immo » et « Une histoire vraie » : mêmes typos et couleurs GNI,
// mais une mise en page propre à chaque format (cartes ivoire façon dictionnaire, citation en grand).

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const IVOIRE = "#F7F3EA"; // ivoire de la charte (code exact à confirmer)
const MARINE_FONCE = "#1B2C42";

const useApparition = () => {
  const frame = useCurrentFrame();
  return (d: number, dy = 24): React.CSSProperties => {
    const p = interpolate(frame, [d, d + 14], [0, 1], { ...clamp, easing: ease });
    return { opacity: p, transform: `translateY(${(1 - p) * dy}px)` };
  };
};

const Sigle: React.FC<{ taille: number; couleurG?: string; style?: React.CSSProperties }> = ({ taille, couleurG = C.marine, style }) => (
  <svg viewBox={`0 0 ${SIGLE.w} ${SIGLE.h}`} width={taille} height={(taille * SIGLE.h) / SIGLE.w} style={style}>
    <path d={SIGLE.gPath} fill={couleurG} />
    <path d={SIGLE.barPath} fill={C.or} />
  </svg>
);

// Mot qui s'écrit lettre à lettre
const MotTape: React.FC<{ texte: string; debut: number; vitesse?: number; style: React.CSSProperties }> = ({ texte, debut, vitesse = 1.4, style }) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor((frame - debut) * vitesse));
  const curseur = frame >= debut && n < texte.length + 6 && Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={style}>
      {texte.slice(0, n)}
      <span style={{ opacity: curseur ? 1 : 0, color: C.or }}>|</span>
    </div>
  );
};

// ======================= LE DICO DE L'IMMO =======================

// Ouverture typographique sur fond ivoire
export const OuvertureDico: React.FC<{ duration: number; signature: string }> = ({ duration, signature }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useApparition();
  const pSigle = spring({ frame, fps, config: { damping: 12, stiffness: 170, mass: 0.6 } });
  const filet = interpolate(frame, [16, 34], [0, 1], { ...clamp, easing: ease });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: IVOIRE, opacity: sortie }}>
      <div style={{ position: "absolute", top: 560, left: 90, right: 90, fontFamily: FONT, color: C.marine }}>
        <Sigle taille={104} style={{ transform: `scale(${Math.min(pSigle, 1.05)})`, transformOrigin: "left center" }} />
        <div style={{ fontWeight: 800, fontSize: 150, lineHeight: 0.98, letterSpacing: -4, marginTop: 40, ...t(6) }}>Le dico</div>
        <div style={{ fontWeight: 800, fontSize: 150, lineHeight: 0.98, letterSpacing: -4, ...t(10) }}>
          de l’<span style={{ color: C.or }}>immo</span>
        </div>
        <div style={{ width: 220 * filet, height: 7, background: C.or, margin: "40px 0 34px" }} />
        <div style={{ fontWeight: 500, fontSize: 40, lineHeight: 1.35, ...t(20) }}>Le jargon des pros, expliqué simplement</div>
        <div style={{ fontWeight: 700, fontSize: 32, lineHeight: 1.4, letterSpacing: 1, textTransform: "uppercase", marginTop: 20, color: C.or, ...t(26) }}>{signature}</div>
      </div>
    </AbsoluteFill>
  );
};

// Entrée de dictionnaire plein écran (ivoire)
export const CarteDefinition: React.FC<{
  numero: string;
  mot: string;
  nature: string;
  definition: string;
  duration: number;
}> = ({ numero, mot, nature, definition, duration }) => {
  const frame = useCurrentFrame();
  const t = useApparition();
  const entree = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: ease });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  const filet = interpolate(frame, [4, 20], [0, 1], { ...clamp, easing: ease });
  const debutDef = 10 + Math.ceil(mot.length / 1.4) + 4;
  return (
    <AbsoluteFill style={{ background: IVOIRE, opacity: Math.min(entree, sortie) }}>
      <div style={{ position: "absolute", top: 210, left: 90, right: 90, display: "flex", alignItems: "center", gap: 22, fontFamily: FONT, ...t(0) }}>
        <Sigle taille={56} />
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.marine, textTransform: "uppercase" }}>Le dico de l’immo</div>
        <div style={{ marginLeft: "auto", fontWeight: 800, fontSize: 30, color: C.or }}>{numero}</div>
      </div>
      <div style={{ position: "absolute", top: 260, left: 90, width: 900 * filet, height: 3, marginTop: 40, background: C.or, opacity: 0.8 }} />
      <div style={{ position: "absolute", top: 640, left: 90, right: 90, fontFamily: FONT, color: C.marine }}>
        <MotTape texte={mot} debut={10} style={{ fontWeight: 800, fontSize: 118, lineHeight: 1.05, letterSpacing: -3, minHeight: 130 }} />
        <div style={{ fontStyle: "italic", fontWeight: 500, fontSize: 36, color: C.or, marginTop: 18, ...t(debutDef - 4) }}>{nature}</div>
        <div style={{ display: "flex", gap: 24, marginTop: 50, ...t(debutDef) }}>
          <div style={{ width: 6, background: C.marine, borderRadius: 3 }} />
          <div style={{ fontWeight: 500, fontSize: 50, lineHeight: 1.32 }}>{definition}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Rappel du mot pendant que David parle : étiquette ivoire en haut, + étiquettes complémentaires
export const RappelMot: React.FC<{ mot: string; details?: [string, number][]; duration: number }> = ({ mot, details = [], duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 180, mass: 0.6 } });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sortie }}>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: IVOIRE,
            borderRadius: 18,
            padding: "14px 30px 16px 22px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
            transform: `translateY(${(1 - Math.min(p, 1)) * -40}px)`,
            opacity: Math.min(1, p * 1.5),
            fontFamily: FONT,
          }}
        >
          <Sigle taille={44} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 4, color: C.or, textTransform: "uppercase" }}>Le dico de l’immo</div>
            <div style={{ fontWeight: 800, fontSize: 52, lineHeight: 1.05, color: C.marine }}>{mot}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {details.map(([d, delai], i) => {
            const q = spring({ frame: frame - delai, fps, config: { damping: 13, stiffness: 200, mass: 0.5 } });
            return (
              <div
                key={i}
                style={{
                  transform: `scale(${Math.max(0, q)})`,
                  background: C.marine,
                  color: IVOIRE,
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 34,
                  borderRadius: 999,
                  padding: "8px 26px 10px",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
                }}
              >
                {d}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Signature discrète (au lieu du bandeau des portraits) : prénom manuscrit or + fonction
export const SignatureNom: React.FC<{ prenom: string; nom: string; fonction: string; duration: number; top?: number }> = ({
  prenom,
  nom,
  fonction,
  duration,
  top = 1040,
}) => {
  const frame = useCurrentFrame();
  const t = useApparition();
  const trait = interpolate(frame, [6, 24], [0, 1], { ...clamp, easing: ease });
  const sortie = interpolate(frame, [duration - 10, duration], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sortie }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top,
          padding: "22px 40px 26px 30px",
          borderRadius: 20,
          background: "rgba(27,44,66,0.72)",
          backdropFilter: "blur(6px)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          fontFamily: FONT,
          color: C.blanc,
          ...t(0, 0),
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, ...t(0) }}>
          <span style={{ fontFamily: "Allison, cursive", fontSize: 130, lineHeight: 0.8, color: C.or }}>{prenom}</span>
          <span style={{ fontWeight: 800, fontSize: 46, letterSpacing: 2, textTransform: "uppercase" }}>{nom}</span>
        </div>
        <div style={{ width: 300 * trait, height: 3, background: C.or, margin: "14px 0 12px" }} />
        <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: 1, ...t(10) }}>{fonction}</div>
      </div>
    </AbsoluteFill>
  );
};

// ======================= UNE HISTOIRE VRAIE =======================

// Ouverture : citation en très grand sur la vidéo floutée, voile marine
export const OuvertureCitation: React.FC<{ video: React.ReactNode; surtitre: string; citation: string[]; auteur: string; duration: number }> = ({
  video,
  surtitre,
  citation,
  auteur,
  duration,
}) => {
  const frame = useCurrentFrame();
  const t = useApparition();
  const sortie = interpolate(frame, [duration - 10, duration], [1, 0], clamp);
  const flou = interpolate(frame, [0, duration], [14, 8]);
  return (
    <AbsoluteFill style={{ background: MARINE_FONCE }}>
      <AbsoluteFill style={{ filter: `blur(${flou}px)`, transform: "scale(1.08)", opacity: 0.55 }}>{video}</AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(27,44,66,0.55) 0%, rgba(27,44,66,0.8) 100%)` }} />
      <div style={{ position: "absolute", top: 520, left: 90, right: 90, fontFamily: FONT, color: C.blanc, opacity: sortie }}>
        <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: 8, color: C.or, textTransform: "uppercase", ...t(0) }}>{surtitre}</div>
        <div style={{ width: 120, height: 6, background: C.or, marginTop: 30, marginBottom: 50, ...t(6) }} />
        {citation.map((l, i) => (
          <div key={i} style={{ fontWeight: 800, fontSize: 92, lineHeight: 1.1, letterSpacing: -2, ...t(12 + i * 7, 30) }}>
            {l}
          </div>
        ))}
        <div style={{ fontWeight: 600, fontSize: 32, marginTop: 50, opacity: 0.9, ...t(32) }}>— {auteur}</div>
      </div>
    </AbsoluteFill>
  );
};

// Zoom très lent (rythme posé du format histoire)
export const ZoomLent: React.FC<{ duration: number; de?: number; a?: number; children: React.ReactNode }> = ({ duration, de = 1, a = 1.06, children }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, duration], [de, a], clamp);
  return <AbsoluteFill style={{ transformOrigin: "50% 40%", transform: `scale(${z})` }}>{children}</AbsoluteFill>;
};

// ======================= ANECDOTE D'AGENT =======================

// Accroche typographique : surtitre or, phrase qui crée la curiosité, vidéo floutée en fond
export const AccrocheAnecdote: React.FC<{ video: React.ReactNode; surtitre: string; lignes: string[]; chute: string; duration: number }> = ({
  video,
  surtitre,
  lignes,
  chute,
  duration,
}) => {
  const frame = useCurrentFrame();
  const t = useApparition();
  const sortie = interpolate(frame, [duration - 10, duration], [1, 0], clamp);
  const trait = interpolate(frame, [4, 20], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: MARINE_FONCE }}>
      <AbsoluteFill style={{ filter: "blur(12px)", transform: "scale(1.08)", opacity: 0.5 }}>{video}</AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(27,44,66,0.5) 0%, rgba(27,44,66,0.85) 100%)" }} />
      <div style={{ position: "absolute", top: 600, left: 90, right: 90, fontFamily: FONT, color: C.blanc, opacity: sortie }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, ...t(0) }}>
          <Sigle taille={52} couleurG={C.blanc} />
          <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: 8, color: C.or, textTransform: "uppercase" }}>{surtitre}</div>
        </div>
        <div style={{ width: 160 * trait, height: 6, background: C.or, margin: "34px 0 46px" }} />
        {lignes.map((l, i) => (
          <div key={i} style={{ fontWeight: 800, fontSize: 96, lineHeight: 1.08, letterSpacing: -2, ...t(8 + i * 6, 30) }}>
            {l}
          </div>
        ))}
        <div style={{ fontFamily: "Allison, cursive", fontSize: 140, lineHeight: 1, color: C.or, marginTop: 20, ...t(30, 20) }}>{chute}</div>
      </div>
    </AbsoluteFill>
  );
};

// Effet « souvenir » : sépia, vignettage et grain léger pendant le retour en arrière
export const Souvenir: React.FC<{ fin: number; children: React.ReactNode }> = ({ fin, children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 8, fin - 6, fin], [0, 1, 1, 0], clamp);
  const flash = interpolate(frame, [fin - 4, fin, fin + 6], [0, 0.55, 0], clamp);
  const grain = (frame * 7919) % 97;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `sepia(${0.75 * k}) saturate(${1 - 0.35 * k}) contrast(${1 + 0.06 * k})` }}>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: k,
          background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,25,10,0.55) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.1 * k,
          backgroundImage: `repeating-radial-gradient(circle at ${grain}% ${(grain * 3) % 100}%, rgba(255,255,255,0.5) 0 1px, rgba(0,0,0,0) 1px 3px)`,
        }}
      />
      <AbsoluteFill style={{ pointerEvents: "none", background: C.blanc, opacity: flash }} />
    </AbsoluteFill>
  );
};

// Repère temporel façon tampon : « Il y a 30 ans… » / « Aujourd'hui »
export const ReperTemps: React.FC<{ texte: string; duration: number; clair?: boolean }> = ({ texte, duration, clair = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sortie }}>
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            transform: `rotate(-3deg) scale(${1.6 - 0.6 * Math.min(p, 1)})`,
            opacity: Math.min(1, p * 1.6),
            border: `5px solid ${clair ? C.or : IVOIRE}`,
            background: clair ? C.marine : "rgba(80,55,25,0.55)",
            color: clair ? C.or : IVOIRE,
            borderRadius: 14,
            padding: "10px 34px 14px",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 58,
            letterSpacing: 3,
            textTransform: "uppercase",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          }}
        >
          {texte}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// La chute : la phrase rapportée en grand, encadrée de guillemets or
export const Chute: React.FC<{ lignes: string[]; source: string; duration: number; top?: number }> = ({ lignes, source, duration, top = 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 12, stiffness: 170, mass: 0.6 } });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sortie }}>
      <div
        style={{
          position: "absolute",
          top,
          left: 70,
          right: 70,
          background: IVOIRE,
          borderRadius: 28,
          padding: "40px 50px 44px",
          boxShadow: "0 14px 40px rgba(0,0,0,0.3)",
          transform: `scale(${0.85 + 0.15 * Math.min(p, 1.03)})`,
          opacity: Math.min(1, p * 1.5),
          fontFamily: FONT,
          color: C.marine,
        }}
      >
        <div style={{ fontFamily: "Allison, cursive", fontSize: 200, lineHeight: 0.5, color: C.or, height: 60 }}>“</div>
        {lignes.map((l, i) => (
          <div key={i} style={{ fontWeight: 800, fontSize: 70, lineHeight: 1.12, letterSpacing: -1 }}>
            {l}
          </div>
        ))}
        <div style={{ fontWeight: 600, fontSize: 30, marginTop: 22, color: C.or }}>{source}</div>
      </div>
    </AbsoluteFill>
  );
};

// Carte de transition « La morale de l'histoire »
export const CarteMorale: React.FC<{ texte: string; duration: number }> = ({ texte, duration }) => {
  const frame = useCurrentFrame();
  const t = useApparition();
  const entree = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: ease });
  const sortie = interpolate(frame, [duration - 8, duration], [1, 0], clamp);
  const trait = interpolate(frame, [6, 22], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: IVOIRE, opacity: Math.min(entree, sortie), alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", fontFamily: FONT, color: C.marine }}>
        <Sigle taille={70} style={{ ...t(0) }} />
        <div style={{ fontFamily: "Allison, cursive", fontSize: 170, lineHeight: 1, color: C.or, marginTop: 30, ...t(4) }}>{texte}</div>
        <div style={{ width: 200 * trait, height: 5, background: C.marine, margin: "20px auto 0" }} />
      </div>
    </AbsoluteFill>
  );
};
