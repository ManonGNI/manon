import { Easing, interpolate } from "remotion";
import trace from "./trace.json";

// Écriture de « Noël s'installe au siège » : la luciole suit le trait de plume de chaque lettre
// (squelette calculé par assets/squelette.py), dans l'ordre d'une écriture à la main.
export const DEBUT = 26; // image (locale à la scène d'écriture) où la luciole commence à écrire
export const FIN = 200; // ≈ 5,8 s d'écriture
export const EPAISSEUR = 20; // largeur du trait qui révèle les lettres

type P = { x: number; y: number };
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const VITESSE_LEVEE = 1.4; // entre deux traits, la plume se déplace plus vite

export const TRAITS = trace.traits.map((t) => {
  const pts = t.map(([x, y]) => ({ x, y }));
  const cumul = [0];
  for (let i = 1; i < pts.length; i++) cumul.push(cumul[i - 1] + dist(pts[i - 1], pts[i]));
  return { pts, cumul, l: cumul[cumul.length - 1], d: "M" + t.map(([x, y]) => `${x} ${y}`).join(" L") };
});

// chronologie : levée de plume (déplacement) puis trait, en « longueur-temps »
const ETAPES: { debut: number; duree: number; trait: number; levee: boolean }[] = [];
let t0 = 0;
TRAITS.forEach((t, i) => {
  if (i > 0) {
    const d = dist(TRAITS[i - 1].pts[TRAITS[i - 1].pts.length - 1], t.pts[0]) / VITESSE_LEVEE;
    ETAPES.push({ debut: t0, duree: d, trait: i, levee: true });
    t0 += d;
  }
  ETAPES.push({ debut: t0, duree: t.l, trait: i, levee: false });
  t0 += t.l;
});
const TOTAL = t0;

const avance = (f: number) =>
  interpolate(f, [DEBUT, FIN], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 0, 0.7, 1),
  });

const surTrait = (i: number, s: number): P => {
  const t = TRAITS[i];
  const c = Math.max(0, Math.min(t.l, s));
  let k = t.cumul.findIndex((v) => v >= c);
  if (k <= 0) return t.pts[0];
  const u = (c - t.cumul[k - 1]) / (t.cumul[k] - t.cumul[k - 1] || 1);
  return { x: t.pts[k - 1].x + (t.pts[k].x - t.pts[k - 1].x) * u, y: t.pts[k - 1].y + (t.pts[k].y - t.pts[k - 1].y) * u };
};

// état de l'écriture à l'image f : position de la plume et longueur tracée de chaque trait
const etat = (f: number) => {
  const T = TOTAL * avance(f);
  let e = ETAPES.findIndex((x) => T < x.debut + x.duree);
  if (e < 0) e = ETAPES.length - 1;
  const et = ETAPES[e];
  const u = Math.max(0, Math.min(1, (T - et.debut) / (et.duree || 1)));
  if (et.levee) {
    const a = TRAITS[et.trait - 1].pts[TRAITS[et.trait - 1].pts.length - 1];
    const b = TRAITS[et.trait].pts[0];
    const v = Easing.inOut(Easing.sin)(u);
    return { pos: { x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v }, trait: et.trait, longueur: 0 };
  }
  return { pos: surTrait(et.trait, u * et.duree), trait: et.trait, longueur: u * et.duree };
};

export const plume = (f: number): P => etat(f).pos;

// longueur visible de chaque trait à l'image f
export const longueursVisibles = (f: number) => {
  if (f >= FIN) return TRAITS.map((t) => t.l);
  const e = etat(f);
  return TRAITS.map((t, i) => (i < e.trait ? t.l : i === e.trait ? e.longueur : 0));
};
