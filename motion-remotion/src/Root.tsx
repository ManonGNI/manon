import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { GniReel, DURATION } from "./GniReel";
import { Webinaire, WEBINAIRE_DURATION } from "./webinaire/Webinaire";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GniReel" component={GniReel} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Composition id="WebinaireLoic" component={Webinaire} durationInFrames={WEBINAIRE_DURATION} fps={30} width={1080} height={1920} />
  </>
);
