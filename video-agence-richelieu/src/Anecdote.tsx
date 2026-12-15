import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Captions } from "./Overlays";
import { FinPartenaire } from "./Expert";
import { OuvertureTemoignage } from "./Rubrique";
import { CarteMorale, Chute, ReperTemps, SignatureNom, ZoomLent } from "./Formats";
import { C, FONT, MEDIA, OFFSETS, SOUS_TITRES } from "./theme";
import { cover } from "./montage";
import VOLUME_MUSIQUE from "./volumeMusiqueAnecdote.json";

// « Anecdote d'agent » : accroche → « Il y a 30 ans… » → « Aujourd'hui »
// → la chute (« Mes parents ont acheté avec vous ») → réaction de Gil → la morale (David : accomplir leurs rêves)
const D = { accroche: 120, histoire: 510, reaction: 88, morale: 66, reves: 171, fin: 150 };
const TR = { a: 10, b: 8, c: 10, d: 10, e: 12 }; // fondus enchaînés
const T_HISTOIRE = D.accroche - TR.a;
const T_REACTION = T_HISTOIRE + D.histoire - TR.b;
export const DUREE_ANECDOTE = Object.values(D).reduce((x, y) => x + y, 0) - Object.values(TR).reduce((x, y) => x + y, 0);

// repères dans le récit (images, depuis le début du plan « histoire » ; source IMG_0361 à 102,10 s)
const AUJOURDHUI = 241; // « qui sont aujourd'hui des hommes et des femmes »
const CHUTE = 357; // « Mes parents ont acheté avec vous »
const FIN_CHUTE = 446; // « … on revient vous voir » ; ensuite « Ça s'est bien passé »

// sous-titres masqués pendant que la chute est affichée en grand (même texte)
const SousTitresHistoire: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= CHUTE - 2 && frame < FIN_CHUTE) return null;
  return <Captions items={SOUS_TITRES.fidelite} offset={OFFSETS.fidelite} />;
};

const enveloppe = (duree: number, f0: number, f1: number) => (f: number) =>
  interpolate(f, [0, f0, duree - f1, duree], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Anecdote: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={D.accroche}>
        <OuvertureTemoignage
          video={
            <ZoomLent duration={D.accroche} de={1.0} a={1.06}>
              <Video src={MEDIA.ecoute} muted style={cover} />
            </ZoomLent>
          }
          titre="La plus belle|récompense|d’un agent"
          sousTitre={["Anecdote · 30 ans de métier"]}
          lieu="Versailles"
          duration={D.accroche}
          decalage={340}
          voileCentre
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.a })} />

      <TransitionSeries.Sequence durationInFrames={D.histoire}>
          <ZoomLent duration={D.histoire} de={1.0} a={1.07}>
            <Video src={MEDIA.fidelite} style={cover} volume={enveloppe(D.histoire, TR.a, TR.b)} />
          </ZoomLent>
        <Sequence from={6} durationInFrames={AUJOURDHUI - 10}>
          <ReperTemps texte="Il y a 30 ans…" duration={AUJOURDHUI - 10} />
        </Sequence>
        <Sequence from={AUJOURDHUI + 2} durationInFrames={CHUTE - AUJOURDHUI - 6}>
          <ReperTemps texte="Aujourd’hui" clair duration={CHUTE - AUJOURDHUI - 6} />
        </Sequence>
        <Sequence from={CHUTE - 4} durationInFrames={FIN_CHUTE - CHUTE + 10}>
          <Chute lignes={["Mes parents ont", "acheté avec vous.", "On revient", "vous voir !"]} source="— Des enfants devenus clients" duration={FIN_CHUTE - CHUTE + 10} top={980} />
        </Sequence>
        <SousTitresHistoire />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.b })} />

      <TransitionSeries.Sequence durationInFrames={D.reaction}>
        <ZoomLent duration={D.reaction} de={1.12} a={1.18}>
          <Video src={MEDIA.reaction} style={cover} volume={enveloppe(D.reaction, TR.b, TR.c)} />
        </ZoomLent>
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 590 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.or, background: C.marine, borderRadius: 999, padding: "8px 24px 10px", letterSpacing: 3, textTransform: "uppercase", boxShadow: "0 6px 16px rgba(0,0,0,0.25)" }}>
            La réaction de Gil
          </div>
        </AbsoluteFill>
        <Captions items={SOUS_TITRES.reaction} offset={OFFSETS.reaction} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.c })} />

      <TransitionSeries.Sequence durationInFrames={D.morale}>
        <CarteMorale texte="La morale de l’histoire" duration={D.morale} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.d })} />

      <TransitionSeries.Sequence durationInFrames={D.reves}>
        <ZoomLent duration={D.reves} de={1.05} a={1.1}>
          <Video src={MEDIA.reves} style={cover} volume={enveloppe(D.reves, TR.d, TR.e)} />
        </ZoomLent>
        <Captions items={SOUS_TITRES.reves} offset={OFFSETS.reves} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TR.e })} />

      <TransitionSeries.Sequence durationInFrames={D.fin}>
        <FinPartenaire photo={MEDIA.fondDavid} agence={["Richelieu", "Immobilier"]} ville="Versailles" signature="Une histoire de confiance" />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    <Sequence name="Signature David" from={T_HISTOIRE + 20} durationInFrames={130}>
      <SignatureNom prenom="David" nom="Bouet" fonction="Directeur · Richelieu Immobilier" duration={130} />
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
