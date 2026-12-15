import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { DUREE_EXPERT, ParoleExpert } from "./ParoleExpert";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Rubrique « Parole d'expert » : Qui achète à Versailles ? (Richelieu Immobilier) */}
    <Composition id="ParoleExpertRichelieu" component={ParoleExpert} durationInFrames={DUREE_EXPERT} fps={30} width={1080} height={1920} />
  </>
);
