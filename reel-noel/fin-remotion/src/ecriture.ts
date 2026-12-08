import { getLength, getPointAtLength } from "@remotion/paths";
import { Easing, interpolate } from "remotion";
import phrase from "./phrase.json";

// Écriture de « Noël s'installe au siège » : la luciole avance calmement de gauche à droite
// en suivant le milieu des lettres, et la phrase dorée se révèle derrière elle.
export const DEBUT = 26; // image (locale à la scène d'écriture) où la luciole commence à écrire
export const FIN = 200; // ≈ 5,8 s d'écriture, à vitesse régulière

const GAUCHE = phrase.left - 6;
const DROITE = phrase.right + 6;

// Hauteur moyenne de l'encre pour chaque colonne de 4 px, lissée : un tracé doux qui épouse les lettres
const PAS = 4;
const colonnes = Math.ceil((DROITE - GAUCHE) / PAS) + 1;
const somme = new Array(colonnes).fill(0);
const nb = new Array(colonnes).fill(0);
for (const d of phrase.paths) {
  for (const s of d.split(/(?=M)/).map((x) => x.trim()).filter(Boolean)) {
    const l = getLength(s);
    for (let u = 0; u <= l; u += 3) {
      const p = getPointAtLength(s, u);
      if (!p) continue;
      const c = Math.round((p.x - GAUCHE) / PAS);
      if (c >= 0 && c < colonnes) {
        somme[c] += p.y;
        nb[c] += 1;
      }
    }
  }
}
const MILIEU = (phrase.top + phrase.bottom) / 2 + 12;
const brut = somme.map((s, c) => (nb[c] ? s / nb[c] : MILIEU));
const RAYON_LISSAGE = 9; // ≈ 36 px
const lisse = brut.map((_, c) => {
  let t = 0;
  let w = 0;
  for (let k = -RAYON_LISSAGE; k <= RAYON_LISSAGE; k++) {
    const j = Math.max(0, Math.min(colonnes - 1, c + k));
    const poids = RAYON_LISSAGE + 1 - Math.abs(k);
    t += (0.6 * brut[j] + 0.4 * MILIEU) * poids;
    w += poids;
  }
  return t / w;
});

export const avance = (f: number) =>
  interpolate(f, [DEBUT, FIN], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 0, 0.7, 1),
  });

// abscisse atteinte par l'écriture
export const xEcriture = (f: number) => GAUCHE + (DROITE - GAUCHE) * avance(f);

// position de la luciole qui écrit (images fractionnaires acceptées)
export const plume = (f: number) => {
  const x = xEcriture(f);
  const c = (x - GAUCHE) / PAS;
  const i = Math.max(0, Math.min(colonnes - 1, Math.floor(c)));
  const j = Math.min(colonnes - 1, i + 1);
  const y = lisse[i] + (lisse[j] - lisse[i]) * (c - i);
  return { x, y };
};
