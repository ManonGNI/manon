# Retour en images · Conférence Romain Cartier (18 décembre 2026)

Reel 9:16 (1080 × 1920), 58 s, 30 i/s, son normalisé (-14 LUFS), musique « Musique adobe 6 » (Drive) baissée automatiquement pendant les prises de parole. Charte GNI : marine #2B4258, or #D9AE57 en accent, blanc ; Montserrat ; trait or du « G » comme seule signature graphique.

Vidéo finale : `GNI-retour-conference-romain-cartier.mp4`

## Déroulé

| Temps | Plan |
|---|---|
| 0 – 14 s | Romain Cartier présente la conférence (bandeau « Romain CARTIER · Conférencier »), sous-titré |
| 14 – 18 s | Salle pleine, puis Romain Cartier sur scène (sans texte, sans sa voix) |
| 18 – 34 s | Témoignages 1 et 2 |
| 34 – 36 s | Public de près, autour des tables |
| 36 – 49 s | Témoignages 3 et 4 |
| 49 – 51 s | Romain Cartier devant son support |
| 51 – 53 s | Témoignage 5 : « J'ai trouvé cette conférence très intéressante. » |
| 54 – 58 s | Buffet au ralenti léger, logo, « Merci à toutes les agences présentes et à Romain Cartier. », site |

## Modifier

- Sous-titres (style habituel : capitales, contour, mot prononcé en or) : `src/mots.json` (texte et minutage mot à mot)
- Ordre et durée des plans : `src/Reel.tsx` (tableau `BLOCS`)
- Extraits vidéo prédécoupés : `public/clips/` (issus des rushes iPhone du dossier Drive)

```bash
npm install
npx remotion studio
npx remotion render src/index.ts RetourConference out/GNI-retour-conference-romain-cartier.mp4
```
