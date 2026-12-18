# Retour en images · Conférence Romain Cartier (18 décembre 2026)

Reel 9:16 (1080 × 1920), 79 s, 30 i/s, son normalisé (-14 LUFS). Charte GNI : marine #2B4258, or #D9AE57 en accent, blanc ; Montserrat ; trait or du « G » comme seule signature graphique.

Vidéo finale : `GNI-retour-conference-romain-cartier.mp4`

## Déroulé

| Temps | Plan |
|---|---|
| 0 – 4 s | Salle de conférence + bloc marine « Retour en images · Conférence Romain Cartier · 18 décembre 2026 · Au siège du Groupe National Immobilier » |
| 4 – 15 s | Romain Cartier présente la conférence (nom en haut d'écran) |
| 15 – 18 s | « 15 conseils pour faire de 2027 une année de réussite » · « Moins, mais mieux » |
| 18 – 25 s | Romain Cartier en conférence |
| 25 – 31 s | Plans de coupe : « Nos agences réunies au siège. » |
| 31 – 66 s | 5 témoignages d'agences, sous-titrés (« Ce que nos agences en retiennent ») |
| 66 – 73 s | Moment convivial : « Et un moment d'échange entre agences. » |
| 73 – 79 s | Logo, « Merci à toutes les agences présentes et à Romain Cartier. », site |

## Modifier

- Sous-titres (style habituel : capitales, contour, mot prononcé en or) : `src/mots.json` (texte et minutage mot à mot)
- Textes, durées, ordre des plans : `src/Reel.tsx` (tableau `BLOCS`)
- Extraits vidéo prédécoupés : `public/clips/` (issus des rushes iPhone du dossier Drive)

```bash
npm install
npx remotion studio
npx remotion render src/index.ts RetourConference out/GNI-retour-conference-romain-cartier.mp4
```
