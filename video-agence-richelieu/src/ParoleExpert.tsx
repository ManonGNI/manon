import React from "react";
import { AbsoluteFill, interpolate, Sequence, Series, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Captions } from "./Overlays";
import { BandeauRubrique, FicheChiffre, FicheEtiquettes, OuvertureTemoignage } from "./Rubrique";
import { CarteQuestion, FicheProfil, FinPartenaire } from "./Expert";
import { BANDEAUX, MEDIA, OFFSETS, SOUS_TITRES } from "./theme";
import { cover, fades } from "./montage";
import VOLUME_MUSIQUE from "./volumeMusique.json";

// Rubrique « Parole d'expert » : Qui achète à Versailles ? — David, Richelieu Immobilier
// Durées en images (30 i/s), une séquence par passage de l'interview
const D = {
  ouverture: 126,
  question: 84,
  primo: 247,
  chateau: 147,
  phase2: 289,
  pieces: 76,
  inverse: 538,
  commercants: 81,
  mouvement: 133,
  fidelite: 510,
  fin: 140,
};
const ORDRE = ["primo", "chateau", "phase2", "pieces", "inverse", "commercants", "mouvement", "fidelite"] as const;
const DEBUT_INTERVIEW = D.ouverture + D.question;
const debut = (k: (typeof ORDRE)[number]) => DEBUT_INTERVIEW + ORDRE.slice(0, ORDRE.indexOf(k)).reduce((a, x) => a + D[x], 0);
const FIN_START = debut("fidelite") + D.fidelite;
export const DUREE_EXPERT = FIN_START + D.fin;

// léger zoom lent sur le plan d'ouverture
const ZoomLent: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, duration], [1.0, 1.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transformOrigin: "50% 40%", transform: `scale(${z})` }}>{children}</AbsoluteFill>;
};

const Plan: React.FC<{ k: (typeof ORDRE)[number] }> = ({ k }) => (
  <>
    <Video src={MEDIA[k]} style={cover} volume={fades(D[k])} />
    <Captions items={SOUS_TITRES[k]} offset={OFFSETS[k]} />
  </>
);

export const ParoleExpert: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Series>
        <Series.Sequence name="Ouverture" durationInFrames={D.ouverture}>
          <OuvertureTemoignage
            video={
              <ZoomLent duration={D.ouverture}>
                <Video src={MEDIA.ecoute} muted style={cover} />
              </ZoomLent>
            }
            titre="Parole|d’expert"
            sousTitre={["Qui achète à Versailles ?"]}
            lieu="Versailles"
            duration={D.ouverture}
          />
        </Series.Sequence>
        <Series.Sequence name="Question" durationInFrames={D.question}>
          <CarteQuestion
            question="Quels clients rencontres-tu le plus souvent ?"
            mention="Question posée par Gil Gauquelin · Groupe National Immobilier"
            duration={D.question}
          />
        </Series.Sequence>
        {ORDRE.map((k) => (
          <Series.Sequence key={k} name={k} durationInFrames={D[k]} premountFor={fps}>
            <Plan k={k} />
          </Series.Sequence>
        ))}
        <Series.Sequence name="Fin" durationInFrames={D.fin}>
          <FinPartenaire photo={MEDIA.fondDavid} agence={["Richelieu", "Immobilier"]} ville="Versailles" signature="Plus forts ensemble" />
        </Series.Sequence>
      </Series>

      {/* ===== Habillage ===== */}
      <Sequence name="Bandeau David" from={debut("primo") + 6} durationInFrames={150}>
        <BandeauRubrique {...BANDEAUX.david} duration={150} />
      </Sequence>

      <Sequence name="Profil 1" from={debut("primo") + 58} durationInFrames={D.primo - 58}>
        <FicheProfil surtitre="Profil 1" titre="Primo-accédants" precision="Jeunes couples avec enfants" duration={D.primo - 58} />
      </Sequence>
      <Sequence name="Atouts : château" from={debut("chateau") + 20} durationInFrames={D.chateau - 20}>
        <FicheEtiquettes titre="Atouts de Versailles" items={[["Le château", 4]]} duration={D.chateau - 20} />
      </Sequence>

      <Sequence name="Profil 2" from={debut("phase2") + 128} durationInFrames={D.phase2 - 128 + D.pieces}>
        <FicheProfil
          surtitre="Profil 2"
          titre="La « phase 2 »"
          precision="Des familles qui s’agrandissent"
          etiquettes={[["4 ou 5 pièces", D.phase2 - 128 + 22]]}
          duration={D.phase2 - 128 + D.pieces}
        />
      </Sequence>

      <Sequence name="Profil 3" from={debut("inverse") + 318} durationInFrames={D.inverse - 318}>
        <FicheProfil
          surtitre="Profil 3"
          titre="Diminuer la voilure"
          precision="Sans quitter Versailles"
          etiquettes={[["Sécurité", 180], ["Confort", 203]]}
          duration={D.inverse - 318}
        />
      </Sequence>
      <Sequence name="Atouts : commerces" from={debut("commercants") + 4} durationInFrames={D.commercants - 4}>
        <FicheEtiquettes titre="Atouts de Versailles" items={[["Des commerçants incroyables", 6]]} duration={D.commercants - 4} />
      </Sequence>

      <Sequence name="Le parcours" from={debut("mouvement") + 6} durationInFrames={D.mouvement - 6}>
        <FicheEtiquettes titre="Le parcours à Versailles" items={[["1er achat", 4], ["On s’agrandit", 22], ["On réduit", 40]]} duration={D.mouvement - 6} />
      </Sequence>

      <Sequence name="30 ans" from={debut("fidelite") + 8} durationInFrames={120}>
        <FicheChiffre valeur={30} libelle="ans de métier" duration={120} />
      </Sequence>
      <Sequence name="Fidélité" from={debut("fidelite") + 222} durationInFrames={D.fidelite - 222}>
        <FicheEtiquettes titre="La richesse du métier" items={[["La confiance", 4], ["La fidélité", 150]]} duration={D.fidelite - 222} />
      </Sequence>

      {/* Musique GNI : très basse sous la voix, remonte dans les blancs et sur les cartes */}
      <Audio src={MEDIA.musique} volume={(f) => VOLUME_MUSIQUE[Math.min(f, VOLUME_MUSIQUE.length - 1)]} />
    </AbsoluteFill>
  );
};
