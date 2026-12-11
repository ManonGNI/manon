# Site événementiel — Convention GNI 2027 · 20 Years Together

Site d’une page de la Convention annuelle et des 20 ans du Groupe National Immobilier
(lundi 28 juin 2027, Marseille). Direction artistique « Summer Disco » : boule à facettes
au soleil, ciel bleu délavé, crème, sable, terracotta, grain argentique.

Site **statique** (HTML / CSS / JavaScript, sans dépendance) : rapide, hébergeable partout
(OVH, o2switch, Netlify, GitHub Pages…), aucun cookie de mesure d'audience.

## Mettre à jour le contenu : un seul fichier

Tout se modifie dans **`assets/js/config.js`** (ouvrable avec TextEdit ou VS Code) :

| Besoin | Clé dans `config.js` |
|---|---|
| Lien du bouton « Découvrir le Pack Formation » | `liens.packFormation` |
| Lien du bouton « Accéder à la billetterie » | `liens.billetterie` |
| Heure exacte du compte à rebours | `dateEvenement` |
| Horaires, programme, intervenants, thématiques (Acte 01) | `conference` |
| Horaires et photo de la soirée (Acte 02) | `soiree` |
| Frise 2007 → 2027 (jalons, photos historiques) | `frise` |
| Chiffres clés | `chiffres` |
| Photos de la galerie | `galerie` |
| Adresses et coordonnées GPS des lieux | `lieux` |
| Accès, transports, hébergements | `acces`, `transports`, `hebergements` |
| E-mail, téléphone, réseaux sociaux | `contact`, `reseaux` |

Une liste vide affiche automatiquement « Annonce à venir » ; un lien vide affiche le bouton
en mode « bientôt disponible ».

**Ajouter une photo** : la déposer dans `assets/img/…` (format `.webp` ou `.jpg`, 1600 px de large
maximum) puis indiquer son chemin dans `config.js`.

## Structure

```
index.html              page unique (SEO, données structurées Event)
mentions-legales.html   modèle à compléter
cgv.html                modèle à compléter
assets/css/style.css    direction artistique
assets/js/config.js     ← contenus et liens paramétrables
assets/js/main.js       animations, boules à facettes, galerie, compte à rebours, carte
assets/img/             logos, photos des éditions précédentes, image de partage
assets/fonts/           polices hébergées localement (Montserrat, Great Vibes, Instrument Serif)
```

## Prévisualiser en local

```bash
cd convention-2027 && python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000

## Avant la mise en ligne

- Renseigner les liens d'inscription et les coordonnées de contact dans `config.js`.
- Vérifier les adresses des deux lieux (`lieux`) et le chiffre « près de 450 agences ».
- Compléter puis faire valider les mentions légales et les CGV.
- Remplacer le domaine `convention.groupenationalimmobilier.fr` (dans `index.html`,
  `robots.txt` et `sitemap.xml`) par l'adresse définitive.
