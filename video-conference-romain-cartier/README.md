# Retour en images · Conférence Romain Cartier (18 décembre 2026)

Reel 9:16 (1080 × 1920), 74 s, 30 i/s, son normalisé (-14 LUFS). Charte GNI : marine #2B4258, or #D9AE57 en accent, blanc ; Montserrat ; trait or du « G » comme seule signature graphique.

Vidéo finale : `GNI-retour-conference-romain-cartier.mp4`

## Déroulé

| Temps | Plan |
|---|---|
| 0 – 14 s | Romain Cartier présente la conférence, jusqu’à « … pour cette belle conférence ! » (bandeau « Romain CARTIER · Conférencier ») |
| 11 – 14 s | « Retour en images · 15 conseils pour faire de 2027 une année de réussite » sur filtre bleu |
| 14 – 21 s | Romain Cartier en conférence |
| 21 – 27 s | Plans de la salle : « Au siège · Une matinée de formation », puis « Ce que nos agences en retiennent » |
| 27 – 62 s | 5 témoignages d'agences, sous-titrés (mot prononcé sur pastille or) |
| 62 – 65 s | Extrait vidéo du buffet, sans titre |
| 65 – 74 s | Logo, « Merci à toutes les agences présentes et à Romain Cartier. », site |

## Modifier

- Sous-titres (style habituel : capitales, contour, mot prononcé en or) : `src/mots.json` (texte et minutage mot à mot)
- Textes, durées, ordre des plans : `src/Reel.tsx` (tableau `BLOCS`)
- Extraits vidéo prédécoupés : `public/clips/` (issus des rushes iPhone du dossier Drive)

```bash
npm install
npx remotion studio
npx remotion render src/index.ts RetourConference out/GNI-retour-conference-romain-cartier.mp4
```
