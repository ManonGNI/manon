import React from "react";
import { AbsoluteFill, interpolate, Sequence, Series, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Captions } from "./Overlays";
import { FinPartenaire } from "./Expert";
import { CarteDefinition, OuvertureDico, RappelMot, SignatureNom } from "./Formats";
import { MEDIA, OFFSETS, SOUS_TITRES } from "./theme";
import { cover, fades } from "./montage";
import VOLUME_MUSIQUE from "./volumeMusiqueDico.json";

// « Le dico de l'immo » : deux expressions du métier expliquées par David (Richelieu Immobilier, Versailles)
const D = { ouverture: 105, def1: 96, phase2: 289, pieces: 76, def2: 102, inverse: 538, mouvement: 133, fin: 140 };
const T = {
  def1: D.ouverture,
  phase2: D.ouverture + D.def1,
  pieces: D.ouverture + D.def1 + D.phase2,
  def2: D.ouverture + D.def1 + D.phase2 + D.pieces,
};
const T_INVERSE = T.def2 + D.def2;
const T_MOUVEMENT = T_INVERSE + D.inverse;
const FIN_START = T_MOUVEMENT + D.mouvement;
export const DUREE_DICO = FIN_START + D.fin;

type Cle = "phase2" | "pieces" | "inverse" | "mouvement";
const Plan: React.FC<{ k: Cle }> = ({ k }) => (
  <>
    <Video src={MEDIA[k]} style={cover} volume={fades(D[k])} />
    <Captions items={SOUS_TITRES[k]} offset={OFFSETS[k]} />
  </>
);

export const DicoImmo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Series>
        <Series.Sequence name="Ouverture" durationInFrames={D.ouverture}>
          <OuvertureDico duration={D.ouverture} signature="Avec David · Richelieu Immobilier, Versailles" />
        </Series.Sequence>
        <Series.Sequence name="Définition 1" durationInFrames={D.def1}>
          <CarteDefinition
            numero="01"
            mot="La phase 2"
            nature="n. f. · jargon de l’immobilier"
            definition="Le deuxième achat : des propriétaires dont la famille s’agrandit."
            duration={D.def1}
          />
        </Series.Sequence>
        <Series.Sequence name="Phase 2" durationInFrames={D.phase2} premountFor={fps}>
          <Plan k="phase2" />
        </Series.Sequence>
        <Series.Sequence name="Pièces" durationInFrames={D.pieces} premountFor={fps}>
          <Plan k="pieces" />
        </Series.Sequence>
        <Series.Sequence name="Définition 2" durationInFrames={D.def2}>
          <CarteDefinition
            numero="02"
            mot="Diminuer la voilure"
            nature="loc. verbale · jargon de l’immobilier"
            definition="Passer à plus petit une fois les enfants élevés, sans quitter sa ville."
            duration={D.def2}
          />
        </Series.Sequence>
        <Series.Sequence name="Inverse" durationInFrames={D.inverse} premountFor={fps}>
          <Plan k="inverse" />
        </Series.Sequence>
        <Series.Sequence name="Mouvement" durationInFrames={D.mouvement} premountFor={fps}>
          <Plan k="mouvement" />
        </Series.Sequence>
        <Series.Sequence name="Fin" durationInFrames={D.fin}>
          <FinPartenaire photo={MEDIA.fondDavid} agence={["Richelieu", "Immobilier"]} ville="Versailles" signature="Plus forts ensemble" />
        </Series.Sequence>
      </Series>

      {/* Signature de David à sa première apparition */}
      <Sequence name="Signature David" from={T.phase2 + 8} durationInFrames={130}>
        <SignatureNom prenom="David" nom="Bouet" fonction="Directeur · Richelieu Immobilier" duration={130} />
      </Sequence>

      {/* Rappel du mot expliqué */}
      <Sequence name="Rappel phase 2" from={T.phase2 + 4} durationInFrames={D.phase2 + D.pieces - 4}>
        <RappelMot mot="La phase 2" details={[["4 ou 5 pièces", D.phase2 + 14]]} duration={D.phase2 + D.pieces - 4} />
      </Sequence>
      <Sequence name="Rappel voilure" from={T_INVERSE + 4} durationInFrames={D.inverse - 4}>
        <RappelMot mot="Diminuer la voilure" details={[["Sécurité", 476], ["Confort", 499]]} duration={D.inverse - 4} />
      </Sequence>
      <Sequence name="Rappel parcours" from={T_MOUVEMENT + 4} durationInFrames={D.mouvement - 4}>
        <RappelMot mot="Le parcours versaillais" details={[["On s’agrandit", 10], ["On réduit", 30]]} duration={D.mouvement - 4} />
      </Sequence>

      {/* Musique GNI : très basse sous la voix, plus présente sur les cartes ; fondu de fin */}
      <Audio
        src={MEDIA.musique}
        volume={(f) =>
          VOLUME_MUSIQUE[Math.min(f, VOLUME_MUSIQUE.length - 1)] *
          interpolate(f, [DUREE_DICO - 50, DUREE_DICO - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        }
      />
    </AbsoluteFill>
  );
};
