// Sous-titres : [début s, fin s, texte] en temps local de chaque extrait (transcription relue et corrigée)
export type Cap = [number, number, string];
export const CAPTIONS: Record<string, Cap[]> = {
  "romain-intro": [
    [0.15, 1.26, "Salut à tous les amis !"],
    [1.26, 2.36, "Aujourd'hui, je suis ravi,"],
    [2.36, 4.88, "je suis au siège du Groupe National Immobilier"],
    [4.88, 6.46, "pour avoir une conférence de trois heures"],
    [6.46, 8.78, "sur les meilleurs conseils *2027*."],
    [8.78, 11.0, "Ça va être chaud, ça va être fort !"],
  ],
  "romain-scene": [
    [0.1, 1.52, "… rebooster comme il se doit"],
    [1.52, 2.82, "pour accompagner des clients"],
    [2.82, 5.84, "dans une période où il y a beaucoup d'attentisme"],
    [5.84, 6.86, "et beaucoup de questions."],
  ],
  "temoin-1": [
    [0.1, 1.26, "Il a été balayé"],
    [1.26, 3.6, "tous les fondamentaux du métier."],
    [3.8, 6.16, "C'était passionnant, *enrichissant*."],
  ],
  "temoin-2a": [
    [0.1, 1.28, "Merci beaucoup à Romain Cartier"],
    [1.28, 2.6, "pour cette formation,"],
    [2.64, 4.0, "c'était hyper enrichissant."],
  ],
  "temoin-2b": [
    [0.1, 1.93, "Très motivant pour clôturer cette année"],
    [1.93, 3.69, "et démarrer *2027*"],
    [3.69, 5.4, "encore meilleure si possible !"],
  ],
  "temoin-3": [
    [0.1, 1.4, "C'est très intéressant."],
    [1.64, 3.3, "Je débute dans l'immobilier,"],
    [3.46, 4.44, "donc on apprend toujours"],
    [4.44, 6.9, "et ça *motive* pour l'avenir."],
  ],
  "temoin-4": [
    [0.1, 1.33, "Cette conférence était super."],
    [1.33, 2.3, "Comme d'habitude, avec le GNI,"],
    [2.3, 4.12, "on est toujours bien accueillis, bien reçus."],
    [4.12, 5.5, "Avec des conférenciers comme Romain Cartier,"],
    [5.5, 6.23, "c'était *le top* !"],
  ],
  "temoin-5a": [
    [0.05, 2.25, "J'ai trouvé cette conférence très intéressante."],
    [2.25, 3.65, "Je connaissais pas Romain Cartier…"],
  ],
  "temoin-5b": [
    [0.05, 1.38, "Et d'ailleurs, suite à ça,"],
    [1.38, 3.9, "je lui ai proposé de venir intervenir *dans mon agence*."],
  ],
};
