import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { DicoImmo, DUREE_DICO } from "./DicoImmo";
import { DUREE_HISTOIRE, HistoireVraie } from "./HistoireVraie";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Format 1 : « Le dico de l'immo » — la phase 2, diminuer la voilure */}
    <Composition id="DicoImmoRichelieu" component={DicoImmo} durationInFrames={DUREE_DICO} fps={30} width={1080} height={1920} />
    {/* Format 3 : « Une histoire vraie » — les enfants en poussette devenus clients */}
    <Composition id="HistoireVraieRichelieu" component={HistoireVraie} durationInFrames={DUREE_HISTOIRE} fps={30} width={1080} height={1920} />
  </>
);
