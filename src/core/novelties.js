/* Nouveautés : à chaque mise à jour, la première ouverture de l'application affiche la liste de ce qui a changé.
   À CHAQUE PUBLICATION : ajouter ici une entrée pour la nouvelle version (en tête de la liste), en phrases simples. */
export const NOVELTIES=[
 {v:"0.3.15",
  nouveau:["Réglages : « Titres longs dans les bulles » — tout afficher, ou raccourcir un titre trop long avec « … » pour qu'il reste sur une ligne avec les icônes de droite."],
  modifie:["Fiche d'un élément : un bouton « Retour » (bleu, à gauche) ferme la fiche sans rien valider ; pour une tâche ou une liste, « Terminer » (vert, à droite) valide.",
   "Bulles étroites : le titre n'est plus écrasé, les icônes passent sous le titre si besoin ; plus aucun texte ne sort de son cadre (contrôle automatique ajouté)."]},
 {v:"0.3.14",
  modifie:["Liste à cocher : si vous la terminez sans le vouloir puis la rouvrez, tous ses éléments sont de nouveau décochés."]},
 {v:"0.3.13",
  modifie:["Bulles : les personnes, l’icône commentaire et l’éclair de priorité sont alignés à droite, toujours au même endroit.",
   "Téléphone : le bouton « + » va jusqu’aux bords et jusqu’à la barre des onglets, aussi avec un texte agrandi ou réduit."]},
 {v:"0.3.12",
  nouveau:["Priorités : les rendez-vous, sorties, anniversaires à venir et les notes apparaissent aussi dans les quatre cartes.",
   "Bulles : la priorité se voit d'un coup d'œil (un éclair rouge : urgent et important ; orange : urgent ; jaune : important).",
   "Réglages : un bouton « Voir les nouveautés », sous le numéro de version, pour relire cette liste à tout moment."],
  modifie:["Fenêtre d'un élément : la priorité se choisit parmi les quatre noms des cartes (« Ni urgent ni important » par défaut).",
   "Cette fenêtre s'affiche maintenant aussi quand aucune version n'avait encore été mémorisée sur l'appareil."]},
 {v:"0.3.11",
  nouveau:[
   "Couleurs des types : dans les Réglages, vous choisissez la couleur de chaque type d'élément parmi 10 couleurs lisibles.",
   "Icône commentaire sur chaque bulle : on lit, écrit et supprime ses commentaires sans ouvrir la fiche.",
   "Bouton « Annuler » après avoir terminé, supprimé ou déplacé un élément. Sa durée se règle dans les Réglages (3 secondes par défaut, 5 au maximum).",
   "Priorités : un bouton « Ajouter » dans chaque carte, qui crée l'élément directement dans cette priorité.",
   "Récap : bouton « Ajouter aujourd'hui » dans la carte « Aujourd'hui ».",
   "Tâches terminées : elles restent maintenant dans leur carte, barrées, à la fin (récap, priorités, thèmes, étiquettes, calendrier). Désactivable dans les Réglages.",
   "Récap : flèches pour passer au jour précédent ou suivant (et bouton « Aujourd'hui » pour revenir).",
   "Résumé en haut du récap, de la semaine et du mois : nombre de tâches à faire, de rendez-vous, de sorties et d'anniversaires.",
   "Réglages : un champ « Rechercher un réglage » en haut de la page.",
   "Sur téléphone, maintenez un onglet de la barre du bas puis glissez-le pour changer l'ordre des onglets.",
   "Cartes de thèmes : trois styles au choix dans les Réglages (bandeau coloré par défaut, épuré, tout en couleur), et sous-thèmes qui se plient et se déplient d'un clic (la flèche « › » ouvre la page).",
   "Quand un thème ou une étiquette est ouvert, ce que vous créez y est rangé automatiquement."],
  modifie:[
   "Priorités : les cartes s'appellent maintenant « Urgent et important », « Urgent mais pas important », « Important mais pas urgent » et « Ni urgent ni important ».",
   "Fenêtre d'un élément : bouton « Terminer » en bas, crayon « Modifier » en haut à droite.",
   "Menu : nouvel ordre des onglets (Tâches, Priorités, Thèmes, Anniversaires, Habitudes, Étiquettes, Famille, Réglages). Tous les onglets sont réaffichés une fois.",
   "Thèmes : les éléments d'un sous-thème s'affichent en bulles complètes, et la page d'un thème ne répète plus les éléments de ses sous-thèmes.",
   "Icônes de thème et de sous-thème : des dossiers emboîtés.",
   "Jours fériés : La Réunion est maintenant la région par défaut (modifiable dans les Réglages). Le 20 décembre apparaît donc comme férié.",
   "Réglages : classés en rubriques (Compte et famille, Apparence, Thèmes et menu, Tâches et calendrier, Notifications et comportement, Données), repliées sur téléphone, avec un champ pour rechercher un réglage.",
   "Nouveaux choix par défaut : taille d'affichage « Petit » et intensité des couleurs « Forte » (ceux qui ont déjà choisi gardent leur choix).",
   "Micro (dictée vocale) : il ne s'arrête plus tout seul, seulement quand vous réappuyez sur le micro.",
   "Filtres : Type, Pour, Thème et Étiquette permettent maintenant de cocher plusieurs choix à la fois.",
   "Filtres : le bouton « Terminées » indique « affichées » ou « masquées » et change d'état d'un seul toucher (le même réglage que dans les Réglages).",
   "Réglages : dans chaque liste, le choix par défaut est proposé en premier.",
   "La légende des couleurs sous le calendrier est retirée."]}
];
const num=v=>String(v).split(".").map(x=>+x||0);
export const newer=(a,b)=>{const x=num(a),y=num(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0)}return false};
