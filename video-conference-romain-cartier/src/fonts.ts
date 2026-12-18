import { continueRender, delayRender, staticFile } from "remotion";

// Charte GNI : Montserrat (Bold / ExtraBold pour les titres, Regular / Medium pour les textes)
const FONTS: [string, string][] = [
  ["400", "fonts/montserrat-latin-400-normal.woff2"],
  ["500", "fonts/montserrat-latin-500-normal.woff2"],
  ["700", "fonts/montserrat-latin-700-normal.woff2"],
  ["800", "fonts/montserrat-latin-800-normal.woff2"],
];
const handle = delayRender("Chargement des polices");
Promise.all(FONTS.map(([w, f]) => new FontFace("Montserrat", `url(${staticFile(f)})`, { weight: w }).load()))
  .then((faces) => { faces.forEach((f) => document.fonts.add(f)); continueRender(handle); })
  .catch((e) => { console.error(e); continueRender(handle); });
