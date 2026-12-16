/* =====================================================================
   CONVENTION GNI 2027 — FICHIER DE PARAMÉTRAGE
   ---------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour mettre à jour le site :
   liens d'inscription, horaires, programme, intervenants, frise,
   photos, informations pratiques, contacts et réseaux sociaux.

   Règles simples :
   - Gardez les guillemets "..." autour des textes.
   - Une liste vide [] affiche automatiquement « Annonce à venir ».
   - Un lien vide "" masque le bouton ou affiche « Bientôt disponible ».
   ===================================================================== */

window.GNI_CONFIG = {

  /* ---------- 1. LIENS D'INSCRIPTION (boutons externes) ---------- */
  liens: {
    // Bouton « DÉCOUVRIR LE PACK FORMATION » (formulaire ou page dédiée)
    packFormation: "",
    // Bouton « ACCÉDER À LA BILLETTERIE » (plateforme de billetterie, ex. Billetweb)
    billetterie: "",
    // Ouvrir ces liens dans un nouvel onglet ?
    nouvelOnglet: true
  },

  /* ---------- 2. DATE & COMPTE À REBOURS ---------- */
  // Format : AAAA-MM-JJTHH:MM:SS+02:00 (heure de Paris en été)
  // Remplacez 00:00 par l'heure d'accueil quand elle sera connue.
  dateEvenement: "2027-06-28T00:00:00+02:00",

  /* ---------- 3. ACTE 01 — CONFÉRENCE (Grotte Cosquer) ---------- */
  conference: {
    horaires: "Accueil dès 13h30 · Conférence 14h30 — 17h30",
    // Programme : { heure: "14h00", titre: "Accueil des participants", detail: "" }
    programme: [
      { heure: "13h30", titre: "Accueil des participants et visite du village partenaires", detail: "" },
      { heure: "14h30", titre: "Conférence", detail: "" },
      { heure: "17h30", titre: "Moment libre pour se préparer", detail: "" }
    ],
    // Intervenants : { nom: "Prénom Nom", role: "Fonction", photo: "assets/img/intervenants/nom.webp" }
    intervenants: [
      { nom: "Dorian Delchambre", role: "Dirigeant, Groupe National Immobilier", photo: "assets/img/intervenants/dorian-delchambre.webp" } // fonction à confirmer
    ],
    // Nombre de silhouettes « à venir » affichées après les intervenants annoncés (0 = aucune)
    intervenantsAVenir: 4,
    // Thématiques : simples textes, ex. "Transmission d'agence"
    thematiques: [],
    // Photo du lieu (optionnelle)
    photo: "assets/img/lieux/cosquer-auditorium.webp"
  },

  /* ---------- 4. ACTE 02 — SOIRÉE (R2 Rooftop) ---------- */
  soiree: {
    horaires: "À partir de 19h00",
    // Photo principale (en arche). Vide = photo d'ambiance d'une édition précédente.
    photo: "assets/img/lieux/r2-coucher-de-soleil.webp",
    // Bandeau photos du lieu : { src: "...", legende: "...", format: "large" | "haut" | "panorama" }
    galerie: [
      { src: "assets/img/lieux/r2-terrasse.webp", legende: "Lumière dorée sur la terrasse", format: "large" },
      { src: "assets/img/lieux/r2-silhouettes.webp", legende: "Coucher de soleil", format: "haut" },
      { src: "assets/img/lieux/r2-vue-marseille.webp", legende: "Vue sur Marseille", format: "panorama" }
    ]
  },

  /* ---------- 4 bis. TÊTE D'AFFICHE DE LA SOIRÉE ---------- */
  // afficher: false = le bloc disparaît du site.
  // confirme: false = mention « Sous réserve de confirmation » affichée.
  // role : ex. « DJ set » — laissé vide tant que la prestation n'est pas définie.
  teteAffiche: {
    afficher: true,
    confirme: false,
    nom: "Yann Muller",
    role: "",
    accroche: "Pour faire vibrer le toit-terrasse le soir des 20\u00a0ans.",
    photo: "assets/img/tete-affiche.webp",
    credit: ""        // ex. « Photo : Nom du photographe »
  },

  /* ---------- 5. FRISE CHRONOLOGIQUE 2007 → 2027 ---------- */
  // { annee: "2007", titre: "...", texte: "...", photo: "assets/img/..." }
  // Les entrées « À COMPLÉTER » sont des emplacements réservés : remplacez-les.
  frise: [
    { annee: "2007", titre: "La naissance du Groupe", texte: "Des agences indépendantes, une même ambition.", photo: "" },
    { annee: "20··", titre: "[Jalon à compléter]", texte: "Emplacement réservé : date clé, chiffre ou photo historique.", photo: "" },
    { annee: "20··", titre: "[Jalon à compléter]", texte: "Emplacement réservé : date clé, chiffre ou photo historique.", photo: "" },
    { annee: "20··", titre: "[Jalon à compléter]", texte: "Emplacement réservé : date clé, chiffre ou photo historique.", photo: "" },
    { annee: "2026", titre: "Un nouveau chapitre", texte: "Le Groupe dévoile sa nouvelle identité.", photo: "" },
    { annee: "2027", titre: "20 ans à Marseille", texte: "Toute la communauté réunie le 28 juin.", photo: "" }
  ],

  /* ---------- 6. CHIFFRES CLÉS (section 20 ans) ---------- */
  // Le premier chiffre est mis en avant en très grand. À vérifier avant publication.
  chiffres: [
    { valeur: "450", prefixe: "Près de", libelle: "agences partenaires" },
    { valeur: "20", prefixe: "", libelle: "ans d'histoire collective" },
    { valeur: "1", prefixe: "", libelle: "groupe d'indépendants" }
  ],

  /* ---------- 7. GALERIE — ÉDITIONS PRÉCÉDENTES ---------- */
  // Ajoutez / retirez des photos : { src: "grande image", mini: "miniature", legende: "..." }
  galerie: [
    { src: "assets/img/editions/edition-05.webp", mini: "assets/img/editions/edition-05-s.webp", legende: "Photo de groupe" },
    { src: "assets/img/editions/edition-01.webp", mini: "assets/img/editions/edition-01-s.webp", legende: "Plénière" },
    { src: "assets/img/editions/edition-03.webp", mini: "assets/img/editions/edition-03-s.webp", legende: "Soirée" },
    { src: "assets/img/editions/edition-13.webp", mini: "assets/img/editions/edition-13-s.webp", legende: "Esprit d'équipe" },
    { src: "assets/img/editions/edition-14.webp", mini: "assets/img/editions/edition-14-s.webp", legende: "Concert" },
    { src: "assets/img/editions/edition-04.webp", mini: "assets/img/editions/edition-04-s.webp", legende: "Piste de danse" },
    { src: "assets/img/editions/edition-19.webp", mini: "assets/img/editions/edition-19-s.webp", legende: "Lumière dorée" },
    { src: "assets/img/editions/edition-15.webp", mini: "assets/img/editions/edition-15-s.webp", legende: "Réunis" },
    { src: "assets/img/editions/edition-11.webp", mini: "assets/img/editions/edition-11-s.webp", legende: "Conférence" },
    { src: "assets/img/editions/edition-20.webp", mini: "assets/img/editions/edition-20-s.webp", legende: "Apéritif en terrasse" },
    { src: "assets/img/editions/edition-02.webp", mini: "assets/img/editions/edition-02-s.webp", legende: "Accueil" },
    { src: "assets/img/editions/edition-16.webp", mini: "assets/img/editions/edition-16-s.webp", legende: "Rencontres" },
    { src: "assets/img/editions/edition-22.webp", mini: "assets/img/editions/edition-22-s.webp", legende: "Sur scène" },
    { src: "assets/img/editions/edition-10.webp", mini: "assets/img/editions/edition-10-s.webp", legende: "Village partenaires" }
  ],

  /* ---------- 8. INFORMATIONS PRATIQUES ---------- */
  lieux: {
    conference: {
      nom: "Grotte Cosquer",
      sousTitre: "Cosquer Méditerranée",
      adresse: "Villa Méditerranée, Promenade Robert Laffont, 13002 Marseille", // À VÉRIFIER
      itineraire: "Cosquer Méditerranée, Promenade Robert Laffont, 13002 Marseille", // texte envoyé à Google Maps
      lat: 43.2972, lng: 5.3611
    },
    soiree: {
      nom: "R2 Rooftop",
      sousTitre: "Les Terrasses du Port",
      adresse: "9 Quai du Lazaret, 13002 Marseille", // À VÉRIFIER
      itineraire: "Les Terrasses du Port, 9 Quai du Lazaret, 13002 Marseille", // texte envoyé à Google Maps
      lat: 43.3061, lng: 5.3653
    }
  },
  // Trajet entre les deux lieux (A → B). Vide = bouton « Calculer » vers Google Maps.
  // Renseignez des durées vérifiées, ex. aPied: "25 min", enVoiture: "10 min", distance: "2 km".
  trajet: { aPied: "", enVoiture: "", distance: "" },
  // Parkings conseillés, affichés sur la carte (repères « P ») et dans la liste.
  // { nom: "Parking ...", adresse: "...", lat: 43.30, lng: 5.36, pres: "conference" | "soiree", aPied: "3 min", lien: "https://..." }
  // Vide = liens « Voir les parkings » vers Google Maps autour de chaque lieu.
  parkings: [],
  // Texte libre (vide = « Informations à venir »)
  acces: "",
  transports: "",
  hebergements: [],   // { nom: "Hôtel ...", detail: "à 5 min à pied", lien: "https://..." }

  /* ---------- 9. CONTACT, RÉSEAUX, PAGES LÉGALES ---------- */
  contact: {
    email: "",        // ex. "convention@..."
    telephone: ""
  },
  reseaux: [
    { nom: "Instagram", url: "" },
    { nom: "LinkedIn", url: "" },
    { nom: "Facebook", url: "" }
  ],
  pages: {
    mentionsLegales: "mentions-legales.html",
    cgv: "cgv.html"
  }
};
