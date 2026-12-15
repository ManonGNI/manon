import React from "react";
import { AbsoluteFill, interpolate, Sequence } from "remotion";
import { Audio, Video } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Captions } from "./Overlays";
import { FinPartenaire } from "./Expert";
import { OuvertureCitation, SignatureNom, ZoomLent } from "./Formats";
import { MEDIA, OFFSETS, SOUS_TITRES } from "./theme";
import { cover } from "./montage";
import VOLUME_MUSIQUE from "./volumeMusiqueHistoire.json";

// « Une histoire vraie » : format court et posé — la passion du métier, puis les enfants vus en poussette
// qui reviennent acheter avec David. Fondus enchaînés lents, zoom lent, musique plus présente.
const D = { ouverture: 120, passion: 172, reves: 171, fidelite: 510, fin: 150 };
const F = 12; // fondu enchaîné entre les plans (images)
const T_PASSION = D.ouverture - F;
export const DUREE_HISTOIRE = D.ouverture + D.passion + D.reves + D.fidelite + D.fin - 4 * F;

// volume d'un plan : montée et descente douces, calées sur les fondus enchaînés
const enveloppe = (duree: number) => (f: number) =>
  interpolate(f, [0, F, duree - F, duree], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Cle = "passion" | "reves" | "fidelite";
const Plan: React.FC<{ k: Cle; zoom: [number, number] }> = ({ k, zoom }) => (
  <AbsoluteFill>
    <ZoomLent duration={D[k]} de={zoom[0]} a={zoom[1]}>
      <Video src={MEDIA[k]} style={cover} volume={enveloppe(D[k])} />
    </ZoomLent>
    <Captions items={SOUS_TITRES[k]} offset={OFFSETS[k]} />
  </AbsoluteFill>
);

export const HistoireVraie: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={D.ouverture}>
        <OuvertureCitation
          video={<Video src={MEDIA.ecoute} muted style={cover} />}
          surtitre="Une histoire vraie"
          citation={["« Mes parents", "ont acheté", "avec vous. »"]}
          auteur="Les enfants de ses clients, 30 ans après"
          duration={D.ouverture}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: F })} />
      <TransitionSeries.Sequence durationInFrames={D.passion}>
        <Plan k="passion" zoom={[1.0, 1.05]} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: F })} />
      <TransitionSeries.Sequence durationInFrames={D.reves}>
        <Plan k="reves" zoom={[1.1, 1.15]} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: F })} />
      <TransitionSeries.Sequence durationInFrames={D.fidelite}>
        <Plan k="fidelite" zoom={[1.0, 1.08]} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: F })} />
      <TransitionSeries.Sequence durationInFrames={D.fin}>
        <FinPartenaire photo={MEDIA.fondDavid} agence={["Richelieu", "Immobilier"]} ville="Versailles" signature="Une histoire de confiance" />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    <Sequence name="Signature David" from={T_PASSION + 14} durationInFrames={140}>
      <SignatureNom prenom="David" nom="Bouet" fonction="Directeur · Richelieu Immobilier" duration={140} />
    </Sequence>

    {/* Musique plus présente que dans les autres formats, fondu de fin */}
    <Audio
      src={MEDIA.musique}
      volume={(f) =>
        VOLUME_MUSIQUE[Math.min(f, VOLUME_MUSIQUE.length - 1)] *
        interpolate(f, [DUREE_HISTOIRE - 60, DUREE_HISTOIRE - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      }
    />
  </AbsoluteFill>
);
