import { staticFile } from "remotion";

// Charte GNI : marine dominant, or en accent rare, blanc
export const C = { marine: "#2B4258", or: "#D9AE57", blanc: "#FFFFFF" };
export const FONT = "Montserrat, 'Helvetica Neue', Arial, sans-serif";

// Passages découpés dans IMG_0360.MOV et IMG_0361.MOV (interview de David, agence Richelieu Immobilier, Versailles),
// remis à la verticale 1080 × 1920, voix débruitée et normalisée. Début de chaque clip = temps source indiqué (s).
export const MEDIA = {
  ecoute: staticFile("clips/ecoute.mp4"), // 6,00 : David écoute la question (fond de l'ouverture, sans son)
  passion: staticFile("clips/passion.mp4"), // IMG_0360 à 22,45 : « Nous faisons ce métier par passion »
  reves: staticFile("clips/reves.mp4"), // IMG_0360 à 33,50 : « … accomplir leurs rêves »
  chateau: staticFile("clips/chateau.mp4"), // 30,55
  phase2: staticFile("clips/phase2.mp4"), // 47,98
  pieces: staticFile("clips/pieces.mp4"), // 60,65
  inverse: staticFile("clips/inverse.mp4"), // 63,40
  commercants: staticFile("clips/commercants.mp4"), // 81,55
  mouvement: staticFile("clips/mouvement.mp4"), // 90,15
  fidelite: staticFile("clips/fidelite.mp4"), // 102,10
  rire: staticFile("clips/rire.mp4"),
  sourire: staticFile("clips/sourire.mp4"),
  reaction: staticFile("clips/reaction.mp4"), // IMG_0361 à 119,45 : réaction de Gil « Un beau chemin de vie » (David à l'image)
  fondDavid: staticFile("medias/fond-david.jpg"),
  logoBlanc: staticFile("medias/logo-gni-blanc.png"),
  logoBleu: staticFile("medias/logo-gni-bleu.png"),
  musique: staticFile("medias/musique.m4a"), // « Musique GNI instrumentale 2 », 79,5 premières secondes, fondu de fin
};

export const OFFSETS: Record<string, number> = {
  passion: 22.45, reves: 33.5, chateau: 30.55, phase2: 47.98, pieces: 60.65, inverse: 63.4, commercants: 81.55, mouvement: 90.15, fidelite: 102.1, reaction: 119.45,
};

export const BANDEAUX = {
  david: { prenom: "David", nom: "Bouet", structure: "Directeur · Richelieu Immobilier" },
};

export type Mot = [string, number, number];

// Sous-titres mot à mot (temps du fichier source : IMG_0360 pour passion et rêves, IMG_0361 pour le reste)
export const SOUS_TITRES: Record<string, Mot[][]> = {
  reaction: [
    [["C’est", 119.58, 119.80], ["génial.", 119.80, 120.14]],
    [["Un", 120.34, 120.54], ["beau", 120.54, 120.70], ["chemin", 120.70, 120.96], ["de", 120.96, 121.70], ["vie.", 121.70, 122.16]],
  ],
  passion: [
    [["Nous", 22.52, 22.66], ["faisons", 22.66, 22.90], ["ce", 22.90, 23.04], ["métier", 23.04, 23.74]],
    [["par", 23.74, 24.60], ["passion.", 24.60, 24.94]],
    [["C’est", 25.34, 25.42], ["la", 25.42, 25.56], ["première", 25.56, 25.78], ["chose", 25.78, 26.06]],
    [["avec", 26.06, 26.22], ["Florian,", 26.22, 26.68]],
    [["ça", 26.76, 26.82], ["a", 26.82, 27.02], ["été", 27.02, 27.16], ["notre", 27.16, 27.40], ["passion.", 27.40, 28.15]],
  ],
  reves: [
    [["D’aider", 33.56, 33.88], ["nos", 33.88, 34.14], ["clients,", 34.14, 34.50]],
    [["de", 34.90, 35.00], ["les", 35.00, 35.08], ["faire", 35.08, 35.26], ["rêver", 35.26, 35.68]],
    [["et", 35.68, 35.84], ["de", 35.84, 36.06], ["surtout", 36.06, 36.38], ["accomplir", 36.38, 36.88]],
    [["leurs", 36.88, 37.06], ["rêves.", 37.06, 37.58]],
    [["C’est", 37.80, 37.98], ["pour", 37.98, 38.20], ["nous", 38.20, 38.34]],
    [["le", 38.34, 38.48], ["plus", 38.48, 38.66], ["important.", 38.66, 39.10]],
  ],
  chateau: [
    [["Je", 30.64, 30.68], ["vous", 30.68, 30.80], ["rappelle", 30.80, 30.94], ["qu’on", 30.94, 31.12], ["a", 31.12, 31.24]],
    [["un", 31.24, 31.36], ["joli", 31.36, 31.50], ["château", 31.50, 32.04], ["et", 32.04, 32.34], ["qu’il", 32.34, 32.48]],
    [["faut", 32.48, 32.60], ["en", 32.60, 32.82], ["profiter.", 32.82, 33.20]],
    [["Je", 33.74, 33.76], ["fais", 33.76, 33.88], ["un", 33.88, 33.98], ["peu", 33.98, 34.08], ["de", 34.08, 34.24], ["pub,", 34.24, 34.38]],
    [["c’est", 34.66, 34.88], ["évident.", 34.88, 35.34]],
  ],
  phase2: [
    [["Après,", 47.96, 48.34], ["on", 48.76, 49.88], ["nous", 49.88, 50.20], ["demande", 50.20, 50.60], ["souvent", 50.60, 51.42]],
    [["la", 51.42, 52.44], ["phase", 52.44, 52.72], ["2,", 52.72, 52.98]],
    [["c’est-à-dire", 53.12, 53.48], ["des", 53.48, 53.72], ["personnes", 53.72, 53.96]],
    [["qui", 53.96, 54.18], ["ont", 54.18, 54.18], ["déjà", 54.18, 54.44], ["acheté", 54.44, 54.62], ["à", 54.62, 54.80], ["Versailles", 54.80, 55.48]],
    [["et", 55.48, 55.94], ["qui", 55.94, 56.48], ["agrandissent", 56.48, 56.80], ["leur", 56.80, 56.96]],
    [["famille.", 56.96, 57.40]],
  ],
  pieces: [
    [["C’est", 60.72, 60.88], ["plutôt", 60.88, 61.10], ["des", 61.10, 61.28], ["quatre", 61.28, 61.50]],
    [["pièces", 61.50, 62.00], ["ou", 62.00, 62.22], ["des", 62.22, 62.40], ["cinq", 62.40, 62.54], ["pièces.", 62.54, 63.06]],
  ],
  inverse: [
    [["Et", 63.44, 63.64], ["on", 63.64, 63.72], ["a", 63.72, 63.88], ["l’inverse.", 63.88, 64.28]],
    [["L’inverse,", 64.54, 65.04], ["c’est", 65.26, 65.44], ["des", 65.44, 65.78], ["personnes", 65.78, 65.94]],
    [["qui", 65.94, 66.16], ["ont", 66.16, 66.58], ["élevé", 66.58, 66.82], ["leurs", 66.82, 67.02], ["enfants", 67.02, 67.44]],
    [["depuis", 67.44, 68.18], ["des", 68.18, 68.38], ["années,", 68.38, 68.62]],
    [["qui", 68.72, 68.86], ["se", 68.86, 69.20], ["retrouvent", 69.20, 69.54], ["avec", 69.54, 69.98], ["des", 69.98, 70.38]],
    [["beaux", 70.38, 70.50], ["appartements", 70.50, 71.46], ["ou", 71.46, 71.92], ["des", 71.92, 72.10]],
    [["belles", 72.10, 72.24], ["maisons,", 72.24, 72.66]],
    [["et", 72.72, 72.80], ["qui", 72.80, 72.90], ["se", 72.90, 73.12], ["retrouvent,", 73.12, 73.22]],
    [["ce", 73.22, 73.26], ["qu’on", 73.26, 73.66], ["dit", 73.66, 73.84], ["dans", 73.84, 74.02], ["mon", 74.02, 74.14], ["jargon,", 74.14, 74.44]],
    [["diminuer", 74.70, 75.12], ["la", 75.12, 75.30], ["voilure.", 75.30, 75.72]],
    [["C’est-à-dire", 75.72, 76.24], ["que", 76.24, 76.34], ["ces", 76.34, 76.46], ["personnes-là", 76.46, 76.80]],
    [["ne", 76.80, 76.86], ["veulent", 76.86, 76.98], ["pas", 76.98, 77.24], ["quitter", 77.24, 77.50], ["Versailles", 77.50, 78.22]],
    [["parce", 78.22, 78.48], ["qu’ils", 78.48, 78.64], ["se", 78.64, 78.82], ["sentent", 78.82, 79.00]],
    [["bien,", 79.00, 79.34], ["ils", 79.40, 79.46], ["sont", 79.46, 79.78], ["en", 79.78, 80.06], ["sécurité,", 80.06, 80.48]],
    [["en", 80.54, 80.82], ["confort.", 80.82, 81.24]],
  ],
  commercants: [
    [["On", 81.62, 81.68], ["a", 81.68, 81.84], ["des", 81.84, 82.06], ["commerçants", 82.06, 82.56], ["incroyables", 82.56, 83.14]],
    [["à", 83.14, 83.40], ["Versailles.", 83.40, 84.12]],
  ],
  mouvement: [
    [["Donc,", 90.22, 90.48], ["on", 90.60, 90.72], ["a", 90.72, 91.12], ["ce", 91.12, 91.50], ["mouvement", 91.50, 92.04]],
    [["qui", 92.04, 92.66], ["se", 92.66, 92.96], ["crée", 92.96, 93.08], ["dans", 93.08, 93.34], ["un", 93.34, 93.52], ["sens", 93.52, 93.72]],
    [["et", 93.72, 93.86], ["dans", 93.86, 94.00], ["l’autre.", 94.00, 94.42]],
  ],
  fidelite: [
    [["J’ai", 102.18, 102.44], ["vendu", 102.44, 102.92], ["à", 102.92, 103.06], ["des", 103.06, 103.28], ["clients", 103.28, 103.60]],
    [["il", 103.60, 104.12], ["y", 104.12, 104.16], ["a", 104.16, 104.28], ["30", 104.28, 104.50], ["ans.", 104.50, 104.86]],
    [["Et", 105.26, 105.58], ["ces", 105.58, 105.70], ["personnes-là", 105.70, 106.00], ["me", 106.00, 106.16], ["reviennent", 106.16, 106.36]],
    [["me", 106.36, 106.66], ["voir.", 106.66, 106.92], ["Et", 107.48, 107.50], ["ce", 107.50, 107.56], ["qui", 107.56, 107.68], ["est", 107.68, 107.78], ["assez", 107.78, 107.92]],
    [["bizarre,", 107.92, 108.12], ["c’est", 108.18, 108.28], ["que", 108.28, 108.36], ["j’ai", 108.36, 108.48]],
    [["vu", 108.48, 108.62], ["des", 108.62, 108.92], ["enfants", 108.92, 109.26], ["en", 109.26, 109.54], ["poussette", 109.54, 110.12]],
    [["qui", 110.12, 110.36], ["sont", 110.36, 110.58], ["aujourd’hui", 110.58, 110.88], ["des", 110.88, 111.34]],
    [["hommes", 111.34, 111.46], ["et", 111.46, 111.54], ["des", 111.54, 111.76], ["femmes", 111.76, 112.12], ["et", 112.12, 112.54]],
    [["qui", 112.54, 113.36], ["font", 113.36, 113.52], ["l’inverse.", 113.52, 113.92]],
    [["C’est-à-dire", 114.08, 114.16], ["qu’ils", 114.16, 114.30], ["disent", 114.30, 114.52]],
    [["Mes", 114.68, 114.78], ["parents", 114.78, 114.98], ["ont acheté", 114.98, 115.24], ["avec", 115.24, 115.46]],
    [["vous.", 115.46, 115.62], ["On", 115.64, 115.86], ["revient", 115.86, 116.06], ["vous", 116.06, 116.20], ["voir.", 116.20, 116.64]],
    [["Ça", 116.86, 116.96], ["s’est", 116.96, 117.12], ["bien", 117.12, 117.32], ["passé.", 117.32, 117.60]],
    [["C’est", 117.94, 118.28], ["une", 118.28, 118.36], ["très", 118.36, 118.50], ["belle", 118.50, 118.66], ["histoire.", 118.66, 119.00]],
  ],
};
