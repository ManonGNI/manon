import React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { ScenePanneau } from "./ScenePanneau";
import { SceneEcriture } from "./SceneEcriture";

// Fin du reel : barre du logo → fil doré étincelant → fondu → le fil écrit la phrase → logo
export const FinFilDore: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Panneau, barre en fil doré" durationInFrames={63}>
        <ScenePanneau />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
      <TransitionSeries.Sequence name="Écriture de la phrase" durationInFrames={110}>
        <SceneEcriture />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
