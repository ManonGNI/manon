import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { DURATION, Reel } from "./Reel";

export const RemotionRoot: React.FC = () => (
  <Composition id="RetourConference" component={Reel} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
);
