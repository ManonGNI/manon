import { Easing, interpolate } from "remotion";
import bar from "./barTrack.json";
import { DEBUT, FIN, plume } from "./ecriture";
import type { Point } from "./Luciole";

// Minutage global de la fin (images à 30 i/s)
export const DUREE_PANNEAU = 45;
export const FONDU = 15;
export const DEBUT_ECRITURE_SCENE = DUREE_PANNEAU - FONDU; // la scène d'écriture commence ici (48)
export const DUREE_ECRITURE = 296; // + 2 s de neige sur la phrase et le logo

export const ENVOL = 12; // la luciole, née au bas de la barre, s'envole
const ARRIVEE = DEBUT_ECRITURE_SCENE + DEBUT; // elle commence à écrire (74)
const FIN_PLUME = DEBUT_ECRITURE_SCENE + FIN; // fin de la phrase (138)

// Barre lumineuse du panneau suivie image par image : [xHaut, yHaut, xBas, yBas] (interpolée)
export const barre = (f: number) => {
  const c = Math.max(0, Math.min(bar.length - 1, f));
  const i = Math.floor(c);
  const j = Math.min(bar.length - 1, i + 1);
  const u = c - i;
  const r = bar[i].map((v, k) => v + (bar[j][k] - v) * u);
  return { x1: r[0], y1: r[1], x2: r[2], y2: r[3] };
};

const surBarre = (f: number, p: number): Point => {
  const b = barre(f);
  return { x: b.x1 + (b.x2 - b.x1) * p, y: b.y1 + (b.y2 - b.y1) * p };
};

const bezier = (a: Point, c1: Point, c2: Point, b: Point, t: number): Point => {
  const m = 1 - t;
  return {
    x: m * m * m * a.x + 3 * m * m * t * c1.x + 3 * m * t * t * c2.x + t * t * t * b.x,
    y: m * m * m * a.y + 3 * m * m * t * c1.y + 3 * m * t * t * c2.y + t * t * t * b.y,
  };
};

// Écriture lissée dans le temps : la luciole glisse sans à-coups sur le trait de plume
const plumeFluide = (f: number): Point => {
  let x = 0;
  let y = 0;
  let w = 0;
  for (let k = -6; k <= 6; k++) {
    const g = Math.exp(-(k * k) / 18);
    const p = plume(f + k * 0.5);
    x += p.x * g;
    y += p.y * g;
    w += g;
  }
  return { x: x / w, y: y / w };
};

// Trajet de la luciole sur toute la fin (image globale)
export const luciole = (f: number): Point | null => {
  if (f < 0) return null;
  // la luciole naît au bas de la barre lumineuse du panneau
  if (f <= ENVOL) return surBarre(f, 1);
  if (f < ARRIVEE) {
    // vol en arc, fluide, jusqu'au début de la phrase
    const a = surBarre(ENVOL, 1);
    const b = plumeFluide(DEBUT);
    const t = Easing.inOut(Easing.sin)((f - ENVOL) / (ARRIVEE - ENVOL));
    return bezier(a, { x: a.x + 360, y: a.y - 40 }, { x: b.x - 160, y: b.y + 320 }, b, t);
  }
  if (f <= FIN_PLUME) return plumeFluide(f - DEBUT_ECRITURE_SCENE);
  // fin : la luciole s'élève doucement et s'éteint
  const p = plumeFluide(FIN);
  const u = f - FIN_PLUME;
  return { x: p.x + 18 * Math.sin(u / 6), y: p.y - 2.2 * u };
};

export const intensiteLuciole = (f: number) =>
  interpolate(f, [2, 9, FIN_PLUME + 4, FIN_PLUME + 22], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
