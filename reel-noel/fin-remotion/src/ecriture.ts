import { getLength, getPointAtLength } from "@remotion/paths";
import { Easing, interpolate } from "remotion";
import phrase from "./phrase.json";

// Écriture de « Noël s'installe au siège » : chaque lettre est découpée en traits tracés l'un après l'autre
export const DEBUT = 26; // image (locale à la scène d'écriture) où la luciole commence à écrire
export const FIN = 200; // écriture lente et régulière (≈ 5,8 s)

export const TRAITS = phrase.paths
  .flatMap((d) => d.split(/(?=M)/).map((s) => s.trim()).filter(Boolean))
  .map((d) => ({ d, l: getLength(d) }))
  .filter((t) => t.l > 1);
export const DEPARTS: number[] = [];
let cumul = 0;
for (const t of TRAITS) {
  DEPARTS.push(cumul);
  cumul += t.l;
}
export const LONGUEUR = cumul;

export const avance = (f: number) =>
  interpolate(f, [DEBUT, FIN], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0, 0.75, 1),
  });

export const pointA = (longueur: number) => {
  let i = DEPARTS.findIndex((s, k) => longueur < s + TRAITS[k].l);
  if (i < 0) i = TRAITS.length - 1;
  const local = Math.max(0, Math.min(TRAITS[i].l - 0.01, longueur - DEPARTS[i]));
  return getPointAtLength(TRAITS[i].d, local) ?? { x: phrase.right, y: phrase.top };
};

// position de la plume (images fractionnaires acceptées)
export const plume = (f: number) => pointA(LONGUEUR * avance(f));
