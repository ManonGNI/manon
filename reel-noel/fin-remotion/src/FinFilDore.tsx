import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { DefsLuciole, Eclat, Luciole } from "./Luciole";
import { ScenePanneau } from "./ScenePanneau";
import { SceneEcriture } from "./SceneEcriture";
import { H, W } from "./theme";
import { DEBUT_ECRITURE_SCENE, ENVOL, DUREE_ECRITURE, DUREE_PANNEAU, FONDU, intensiteLuciole, luciole } from "./trajet";

// Une seule luciole dorée, continue d'une scène à l'autre
const LucioleGuide: React.FC = () => {
  const frame = useCurrentFrame();
  // plus petite quand elle écrit la phrase
  const rayon = interpolate(frame, [ENVOL, DEBUT_ECRITURE_SCENE + 26], [42, 26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // longue traînée en vol, plus courte quand elle écrit
  const trainee = interpolate(frame, [DEBUT_ECRITURE_SCENE + 20, DEBUT_ECRITURE_SCENE + 30], [20, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // éclat doré au moment du fondu
  const force = interpolate(frame, [DEBUT_ECRITURE_SCENE - 6, DEBUT_ECRITURE_SCENE + 4, DEBUT_ECRITURE_SCENE + 16], [0, 0.6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = luciole(frame);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <DefsLuciole />
        </defs>
        {p && <Eclat x={p.x} y={p.y} force={force} />}
        <Luciole frame={frame} position={luciole} rayon={rayon} trainee={trainee} intensite={intensiteLuciole(frame)} />
      </svg>
    </AbsoluteFill>
  );
};

// Fin du reel : la luciole illumine la barre du logo → fondu → elle écrit la phrase → logo
export const FinFilDore: React.FC = () => {
  return (
    <AbsoluteFill>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Panneau, barre illuminée" durationInFrames={DUREE_PANNEAU}>
          <ScenePanneau />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FONDU })} />
        <TransitionSeries.Sequence name="Écriture de la phrase" durationInFrames={DUREE_ECRITURE}>
          <SceneEcriture />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <LucioleGuide />
    </AbsoluteFill>
  );
};
