# Retour en images · Conférence Romain Cartier (18 décembre 2026)

Reel 9:16 (1080 × 1920), 72 s, 30 i/s, son normalisé (-14 LUFS). Charte GNI : marine #2B4258, or #D9AE57 en accent, blanc ; Montserrat ; trait or du « G » comme seule signature graphique.

Vidéo finale : `GNI-retour-conference-romain-cartier.mp4`

## Déroulé

| Temps | Plan |
|---|---|
| 0 – 14 s | Romain Cartier présente la conférence (bandeau « Romain CARTIER · Conférencier »), sous-titré |
| 14 – 28 s | Extraits de la salle qui défilent, sans texte (son d'ambiance discret, voix de la salle coupée) |
| 28 – 64 s | 5 témoignages d'agences, sous-titrés (mot prononcé sur pastille or) |
| 64 – 67 s | Extrait vidéo du buffet |
| 67 – 72 s | Carton marine : logo, « Merci à toutes les agences présentes et à Romain Cartier. », site |

## Modifier

- Sous-titres (style habituel : capitales, contour, mot prononcé en or) : `src/mots.json` (texte et minutage mot à mot)
- Ordre et durée des plans : `src/Reel.tsx` (tableaux `BLOCS` et `SALLE`)
- Extraits vidéo prédécoupés : `public/clips/` (issus des rushes iPhone du dossier Drive)

```bash
npm install
npx remotion studio
npx remotion render src/index.ts RetourConference out/GNI-retour-conference-romain-cartier.mp4
```
