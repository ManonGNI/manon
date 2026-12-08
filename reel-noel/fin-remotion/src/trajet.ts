import { Easing, interpolate } from "remotion";
import bar from "./barTrack.json";
import { DEBUT, FIN, plume } from "./ecriture";
import type { Point } from "./Luciole";

// Minutage global de la fin (images à 30 i/s)
export const DUREE_PANNEAU = 63;
export const FONDU = 15;
export const DEBUT_ECRITURE_SCENE = DUREE_PANNEAU - FONDU; // la scène d'écriture commence ici (48)
export const DUREE_ECRITURE = 135;

export const DEBUT_FIL = 8; // la luciole commence à descendre la barre
export const FIN_FIL = 32; // la barre est entièrement dorée
const ENVOL = 40; // la luciole quitte la barre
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

export const progressionFil = (f: number) =>
  interpolate(f, [DEBUT_FIL, FIN_FIL], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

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

// Trajet de la luciole sur toute la fin (image globale)
export const luciole = (f: number): Point | null => {
  if (f < 0) return null;
  if (f < DEBUT_FIL) {
    // arrivée en courbe depuis le haut de l'image jusqu'au sommet de la barre
    const b = surBarre(DEBUT_FIL, 0);
    const t = Easing.out(Easing.cubic)(f / DEBUT_FIL);
    return bezier({ x: 620, y: 260 }, { x: 520, y: 520 }, { x: b.x + 160, y: b.y - 140 }, b, t);
  }
  if (f <= FIN_FIL) return surBarre(f, progressionFil(f));
  if (f <= ENVOL) {
    const p = surBarre(f, 1);
    return { x: p.x + 4 * Math.sin((f - FIN_FIL) / 3), y: p.y - 6 * Math.sin(((f - FIN_FIL) / (ENVOL - FIN_FIL)) * Math.PI) };
  }
  if (f < ARRIVEE) {
    const a = surBarre(ENVOL, 1);
    const b = plume(DEBUT);
    const t = Easing.inOut(Easing.cubic)((f - ENVOL) / (ARRIVEE - ENVOL));
    const p = bezier(a, { x: a.x + 420, y: a.y - 120 }, { x: b.x + 260, y: b.y - 420 }, b, t);
    // léger vol ondulant, comme une vraie luciole
    const ond = Math.sin(t * Math.PI);
    return { x: p.x + 14 * ond * Math.sin(f / 2.7), y: p.y + 12 * ond * Math.cos(f / 3.3) };
  }
  if (f <= FIN_PLUME) return plume(f - DEBUT_ECRITURE_SCENE);
  // fin : la luciole s'élève doucement et s'éteint
  const p = plume(FIN);
  const u = f - FIN_PLUME;
  return { x: p.x + 18 * Math.sin(u / 6), y: p.y - 2.2 * u };
};

export const intensiteLuciole = (f: number) =>
  interpolate(f, [0, 5, FIN_PLUME + 4, FIN_PLUME + 22], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
