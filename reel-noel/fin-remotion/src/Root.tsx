import React from "react";
import { Composition, Folder } from "remotion";
import { FinFilDore } from "./FinFilDore";
import { ScenePanneau } from "./ScenePanneau";
import { SceneEcriture } from "./SceneEcriture";
import { DUREE_ECRITURE, DUREE_PANNEAU, FONDU } from "./trajet";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Scenes">
        <Composition id="Panneau" component={ScenePanneau} durationInFrames={DUREE_PANNEAU} fps={30} width={1080} height={1920} />
        <Composition id="Ecriture" component={SceneEcriture} durationInFrames={DUREE_ECRITURE} fps={30} width={1080} height={1920} />
      </Folder>
      <Composition id="FinFilDore" component={FinFilDore} durationInFrames={DUREE_PANNEAU + DUREE_ECRITURE - FONDU} fps={30} width={1080} height={1920} />
    </>
  );
};
