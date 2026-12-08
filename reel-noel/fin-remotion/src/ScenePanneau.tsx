import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { H, W } from "./theme";

// Panneau Groupe National Immobilier : la luciole naît au bas de la barre lumineuse (voir FinFilDore)
export const ScenePanneau: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <OffthreadVideo src={staticFile("panneau.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
