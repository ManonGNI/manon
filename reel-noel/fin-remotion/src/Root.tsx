import React from "react";
import { Composition, Folder } from "remotion";
import { FinFilDore } from "./FinFilDore";
import { ScenePanneau } from "./ScenePanneau";
import { SceneEcriture } from "./SceneEcriture";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Scenes">
        <Composition id="Panneau" component={ScenePanneau} durationInFrames={63} fps={30} width={1080} height={1920} />
        <Composition id="Ecriture" component={SceneEcriture} durationInFrames={110} fps={30} width={1080} height={1920} />
      </Folder>
      {/* 63 + 110 - 15 (fondu) = 158 images */}
      <Composition id="FinFilDore" component={FinFilDore} durationInFrames={158} fps={30} width={1080} height={1920} />
    </>
  );
};
