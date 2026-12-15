# Parole d'expert — Qui achète à Versailles ? (Richelieu Immobilier)

Contenu complémentaire à la vidéo « Portrait d'agence » de Richelieu Immobilier (Versailles), déjà publiée.
Reel vertical 1080 × 1920, 30 i/s, environ 79 s, construit avec Remotion, dans les mêmes codes graphiques.

Sujet immobilier : le parcours des acheteurs à Versailles, raconté par David Bouet (directeur),
à partir des passages de l'interview non utilisés dans la vidéo publiée (rush IMG_0361.MOV).

## Déroulé

| # | Plan | Habillage |
|---|---|---|
| 1 | Ouverture « Parole d'expert » sur David qui écoute | Sigle, titre, « Qui achète à Versailles ? », pastille Versailles |
| 2 | Carte « Question » | « Quels clients rencontres-tu le plus souvent ? », posée par Gil Gauquelin |
| 3 | Primo-accédants, le château | Bandeau David, Profil 1, Atouts de Versailles |
| 4 | La « phase 2 » (recadrage automatique sur le visage, la caméra bouge) | Profil 2, 4 ou 5 pièces |
| 5 | Diminuer la voilure, les commerçants | Profil 3, Sécurité, Confort, Atouts de Versailles |
| 6 | Le mouvement dans les deux sens | Le parcours à Versailles |
| 7 | 30 ans de métier, les enfants en poussette devenus clients | 30 ans de métier, La confiance, La fidélité |
| 8 | Écran de fin | Logo GNI blanc, Agence partenaire, Richelieu Immobilier — Versailles, « Plus forts ensemble » |

## Fichiers

- `src/ParoleExpert.tsx` : montage et habillage
- `src/Expert.tsx` : carte Question, fiches profil, écran de fin partenaire
- `src/Rubrique.tsx`, `src/Overlays.tsx` : composants communs de la série (repris du projet Alexandra)
- `src/theme.ts` : couleurs, clips, sous-titres mot à mot
- `public/clips/` : passages de l'interview, voix débruitée et normalisée
- `scripts/ducking.py` : courbe de volume de la musique (basse sous la voix)

## Rendu

```bash
npm install
npx remotion render src/index.ts ParoleExpertRichelieu out/GNI-parole-expert-Richelieu.mp4
```
