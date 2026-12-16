import React from "react";
import { AbsoluteFill, interpolate, Sequence } from "remotion";
import { Audio, Video } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Captions } from "./Overlays";
import { FinPartenaire } from "./Expert";
import { BandeauRubrique, OuvertureTemoignage } from "./Rubrique";
import { ReperTemps } from "./Formats";
import { BANDEAUX, MEDIA, OFFSETS, SOUS_TITRES } from "./theme";
import { cover } from "./montage";
import VOLUME_MUSIQUE from "./volumeMusiqueAnecdote.json";

// « Anecdote d'une agence partenaire » : accroche (David rit) → « réaliser les rêves » → « Il y a 30 ans… » → « Aujourd'hui » → écran de fin (David sourit)
// Plans stabilisés sur le décor (cadre verrouillé), sans zoom.
const D = { accroche: 120, reves: 171, histoire: 510, fin: 150 };
const TR = { a: 10, b: 8, e: 14 }; // fondus enchaînés
const T_REVES = D.accroche - TR.a;
export const DUREE_ANECDOTE = Object.values(D).reduce((x, y) => x + y, 0) - Object.values(TR).reduce((x, y) => x + y, 0);

// repères dans le récit (images, depuis le début du plan « histoire » ; source IMG_0361 à 102,10 s)
const AUJOURDHUI = 241; // « qui sont aujourd'hui des hommes et des femmes »
const CHUTE = 357; // « Mes parents ont acheté avec vous »

const enveloppe = (duree: number, f0: number, f1: number) => (f: number) =>
  interpolate(f, [0, f0, duree - f1, duree], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Anecdote: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={D.accroche}>
        <OuvertureTemoignage
          video={
            <Video src={MEDIA.rire} muted playbackRate={0.6} style={cover} />
          }
          titre="La fidélité,|ça se construit…"
          tailleTitre={100}
          sousTitre={["Agence partenaire · Richelieu Immobilier"]}
          lieu="Versailles"
          duration={D.accroche}
          decalage={340}
          voileCentre
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.a })} />

      <TransitionSeries.Sequence durationInFrames={D.reves}>
        <Video src={MEDIA.reves} style={cover} volume={enveloppe(D.reves, TR.a, TR.b)} />
        <Captions items={SOUS_TITRES.reves} offset={OFFSETS.reves} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.b })} />

      <TransitionSeries.Sequence durationInFrames={D.histoire}>
        <Video src={MEDIA.fidelite} style={cover} volume={enveloppe(D.histoire, TR.b, TR.e)} />
        <Sequence from={6} durationInFrames={AUJOURDHUI - 10}>
          <ReperTemps texte="Il y a 30 ans…" duration={AUJOURDHUI - 10} />
        </Sequence>
        <Sequence from={AUJOURDHUI + 2} durationInFrames={CHUTE - AUJOURDHUI - 6}>
          <ReperTemps texte="Aujourd’hui" clair duration={CHUTE - AUJOURDHUI - 6} />
        </Sequence>
        <Captions items={SOUS_TITRES.fidelite} offset={OFFSETS.fidelite} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.e })} />

      <TransitionSeries.Sequence durationInFrames={D.fin}>
        <FinPartenaire photo={MEDIA.fondDavid} video={<Video src={MEDIA.sourire} muted style={cover} />} agence={["Richelieu", "Immobilier"]} ville="Versailles" signature="Une histoire de confiance" />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    <Sequence name="Signature David" from={T_REVES + 15} durationInFrames={130}>
      <BandeauRubrique {...BANDEAUX.david} duration={130} />
    </Sequence>

    <Audio
      src={MEDIA.musique}
      volume={(f) =>
        VOLUME_MUSIQUE[Math.min(f, VOLUME_MUSIQUE.length - 1)] *
        interpolate(f, [DUREE_ANECDOTE - 60, DUREE_ANECDOTE - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      }
    />
  </AbsoluteFill>
);
