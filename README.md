# Planning

Application de planning familial et personnel : tâches, notes, listes à cocher, événements, habitudes, thèmes, priorités et calendrier.

## Où en est le projet

| Étape | Contenu | État |
|---|---|---|
| 1 | Code découpé en modules, tests automatiques | Fait |
| 2 | Application installable et utilisable hors ligne (PWA) | Fait |
| 3 | Comptes, foyer et synchronisation (Firebase) | En ligne : https://planning-famille-82ebd.web.app |
| 4 | Application Windows et Mac (Tauri) | Code écrit ; reste la première fabrication sur GitHub et l'essai réel |
| 5 | Application Android (Capacitor) et rappels iPhone | À faire |

Le projet Firebase est `planning-famille-82ebd`. Si `src/config/firebase.js` est remis à `null`, Planning fonctionne en mode local : les données restent dans le navigateur de cet ordinateur et les écrans de compte sont masqués.

## Lancer l'application

1. Installer [Node.js](https://nodejs.org) (version LTS), une seule fois.
2. Double-cliquer sur `Lancer Planning.cmd`. Le navigateur s'ouvre sur l'application.
3. Fermer la fenêtre noire pour arrêter.

Ouvrir `index.html` par un double-clic ne fonctionne plus : le code est maintenant en plusieurs fichiers et doit passer par le lanceur. La version d'origine, `reference/index.html`, s'ouvre toujours directement.

## Installer et utiliser sans connexion

1. Lancer l'application, puis cliquer sur « Installer l'application » (menu de gauche ou Réglages → Cet appareil).
2. Planning s'ouvre alors dans sa propre fenêtre, avec son icône. Il n'a plus besoin du lanceur ni d'Internet.

- **Sur téléphone**, l'installation demande une adresse Internet sécurisée (https). Elle sera fournie par Firebase (voir « Activer les comptes »). Sur iPhone, elle se fait depuis Safari : Partager → Sur l'écran d'accueil.
- **Mises à jour** : une nouvelle version se télécharge en arrière-plan et s'affiche à l'ouverture suivante. Tant que l'application n'est pas en ligne, il faut relancer `Lancer Planning.cmd` pour que l'application installée la trouve.
- **Rappels** : après « Activer les rappels », ils s'affichent en notifications quand Planning est ouvert, même en arrière-plan. Application fermée, il n'y a pas de rappel avant les étapes 4 et 5.
- **Données** : elles sont liées à l'adresse de l'application. Avant de passer à l'adresse Firebase, télécharger une sauvegarde ici, puis l'importer là-bas.

## Activer les comptes et le partage (une seule fois)

À faire avec votre propre compte Google, sur [console.firebase.google.com](https://console.firebase.google.com). L'offre gratuite (Spark) suffit et ne demande pas de carte bancaire. Les intitulés de la console peuvent changer légèrement.

1. **Créer le projet** : « Créer un projet », un nom (par exemple planning-famille). Google Analytics est inutile.
2. **Comptes** : Authentication → Commencer → Adresse e-mail/Mot de passe → Activer. Ne pas activer le « lien envoyé par e-mail ».
3. **Base de données** : Firestore Database → Créer une base de données → emplacement en Europe (définitif) → **mode production**.
4. **Adresse du projet** : Paramètres du projet → Vos applications → icône Web `</>` → un nom → Enregistrer. Copier le bloc `firebaseConfig` dans `src/config/firebase.js`, à la place de `null`. Ces valeurs ne sont pas secrètes. Ne jamais y mettre de « clé de compte de service ».
5. **Mettre en ligne** les règles de sécurité et l'application (voir ci-dessous).

## Mettre en ligne une version

Dans un terminal ouvert dans ce dossier, en remplaçant `ID-DU-PROJET` par le `projectId` :

```
firebase login
npm run build
firebase deploy --only firestore:rules,hosting --project ID-DU-PROJET
```

L'adresse affichée à la fin (`https://….web.app`) est celle à ouvrir sur tous les appareils. Les outils Firebase s'installent avec `npm install -g firebase-tools` ; sur cet ordinateur ils sont dans le dossier `planning-outils` de l'utilisateur.

## Application Windows et Mac

- **Fermer la fenêtre** ne quitte pas Planning : il reste près de l'horloge pour les rappels. Pour l'arrêter : clic droit sur son icône → Quitter.
- **Démarrer avec l'ordinateur** : Réglages → Cet appareil. Désactivé au départ.
- **Dictée** : celle du système (Windows + H), car celle du navigateur n'existe pas dans l'application.
- **Sauvegarde** : enregistrée dans Téléchargements.
- **Données** : l'application installée a son propre stockage. Se connecter avec son compte pour retrouver ses éléments.

### Fabriquer une nouvelle version

GitHub fabrique les deux installateurs, sans Mac ni outil à installer ici.

1. Augmenter `version` dans `package.json`.
2. Envoyer le code sur GitHub.
3. Sur GitHub : Actions → Installateurs → Run workflow.
4. Les fichiers apparaissent dans Releases. Les applications déjà installées proposent la mise à jour dans Réglages.

Les mises à jour sont signées par une clé privée, gardée hors du projet et dans les secrets GitHub. Si elle est perdue, les applications installées ne peuvent plus se mettre à jour seules.

Les installateurs ne sont pas signés auprès de Microsoft et d'Apple (service payant) : au premier lancement, Windows et Mac affichent un avertissement.

## Compte, foyer et invitations

- **Première personne** : créer son compte, puis « Créer un foyer ». Planning propose de reprendre les données déjà saisies sur l'appareil.
- **Les autres** : onglet Famille → « Créer un code d'invitation ». Le code sert une seule fois et expire après 7 jours.
- **Perso** : visible par son auteur seul. **Famille** : visible et modifiable par tous les membres du foyer.
- **Retirer un membre** : onglet Famille, réservé à la personne qui a créé le foyer. Cette personne ne peut pas quitter le foyer elle-même.
- **Sans connexion** : tout reste utilisable et part au retour d'Internet. Il faut Internet pour se connecter, inviter ou rejoindre un foyer.
- **Modifications simultanées** : deux champs différents d'un même élément sont tous deux gardés, ainsi que tous les commentaires. Pour le même champ, ou pour une même liste à cocher, la dernière synchronisation l'emporte.
- **Appareil partagé** : se déconnecter avant de le prêter, car les données y sont gardées pour le mode hors ligne.
- **Confidentialité** : les règles bloquent les autres utilisateurs, mais les données ne sont pas chiffrées de bout en bout. Le propriétaire du projet Firebase peut les lire depuis la console.

## Reprendre ses données

Les données saisies dans Claude ne sont pas lisibles ici automatiquement.

1. Dans l'ancienne version : Réglages → Sauvegarde → Télécharger.
2. Dans celle-ci : Réglages → Restaurer une sauvegarde → Importer.
3. Si la sauvegarde cite des membres inconnus, indiquer à qui ils correspondent. Mieux vaut inviter la famille avant d'importer.

## Commandes (dans un terminal ouvert dans ce dossier)

| Commande | Effet |
|---|---|
| `npm install` | Installe les outils (une fois) |
| `npm start` | Construit et ouvre l'application |
| `npm run maquette` | Aperçu PC / Mobile avec des données d'exemple, pour indiquer des changements |
| `npm run dev` | Mode développement, la page se recharge à chaque modification |
| `npm run build` | Fabrique la version finale dans `dist/` |
| `npm test` | Lance tous les tests (environ 4 minutes, avec Microsoft Edge, Java et les outils Firebase). Aucun ne touche au vrai projet |

Fermer l'application avant de lancer les tests : ils utilisent la même adresse.

## Organisation du code

| Dossier | Rôle |
|---|---|
| `src/core` | Dates, icônes, état, règles de tri, répétitions, habitudes |
| `src/store` | Stockage local ou partagé, corbeille |
| `src/platform` | Comptes, Firebase, notifications, badge : ce qui dépend de l'appareil ou du serveur |
| `src/parse` | Saisie rapide en français et dictée |
| `src/views` | Les écrans |
| `src/forms` | Les fenêtres de saisie et la recherche |
| `src/actions` | Ce que font les boutons et les raccourcis clavier |
| `src/input` | Ajout rapide, glisser-déposer, gestes tactiles |
| `src/styles`, `src/fonts` | L'apparence et les polices |
| `src/pwa` | Le service worker, qui permet l'ouverture sans connexion |
| `src-tauri` | L'application Windows et Mac : icône près de l'horloge, rappels, mises à jour |
| `.github` | La fabrication automatique des installateurs |
| `public` | Icônes, fiche d'installation, licences des polices |
| `firestore.rules` | Les règles de sécurité, appliquées par le serveur |
| `tools` | Fabrication des icônes, lancement des tests |
| `reference` | La version d'origine, à ne pas modifier : les tests s'y comparent |
| `tests` | Les tests automatiques |

## Différences avec la version d'origine

- **Défilement corrigé.** Hors de Claude, le bas des écrans longs (Réglages par exemple) était inaccessible. Voir `src/styles/corrections.css`.
- **Rubrique « Cet appareil »** ajoutée dans Réglages, pour l'installation et les rappels. Ces boutons n'étaient que dans le menu de gauche, absent sur téléphone.
- **Polices incluses** dans l'application au lieu d'être chargées depuis Google. Le rendu est le même.
- **Bouton « Liste de courses »** retiré de l'onglet Tâches. Une liste se crée avec « Nouveau » (ordinateur) ou le bouton + (téléphone), en choisissant « Liste », ou en tapant « liste : courses ».
- **Boutons « Nouvelle… » du haut** : « Nouvelle tâche », « Nouvelle habitude » et « Nouveau thème » sont retirés sur téléphone (le bouton flottant + les remplace) et, depuis la 0.3.18, aussi sur ordinateur (le bouton « Nouveau » de la barre du haut les remplace). « Thème » est ajouté à son menu.
- **Priorités** : une case par niveau (Haute, Moyenne, Basse, Aucune), sans lien avec la date d'échéance. On change la priorité d'une tâche en la glissant d'une case à l'autre, ou dans sa fiche. Les anciens réglages de la matrice d'Eisenhower (seuils d'importance et d'urgence) sont supprimés.
- **Thèmes** : le bloc de progression (terminées, à faire, en retard) est retiré. L'échéance du thème, s'il y en a une, s'affiche au-dessus de son titre.
- **Cartes de thèmes** : elles affichent les éléments en cours ou à venir du thème (6 au maximum), puis chaque sous-thème dans son propre encadré (3 éléments au maximum). Un bouton + permet d'y ajouter directement un élément ou un sous-thème.
- **Couleurs** : la pastille choisie garde sa couleur au lieu de devenir noire.
- **Onglet « Tâches » unique** (17 décembre) : « Aujourd'hui », « Tâches » et « Calendrier » sont réunis. Un sélecteur en haut propose Aujourd'hui, Semaine, Mois et Toutes (la liste « Tâches et notes » d'origine, avec ses filtres).
- **Toutes** : tâches, listes, notes et événements sont réunis par date (En retard, Aujourd'hui, À venir, Sans date), sans section Notes séparée.
- **« Perso » devient « Privé »** partout où ça désigne ce que vous seul voyez (filtre Tout | Privé | Famille, formulaires, fiche, messages). L'étiquette créée par le bouton « Créer Courses, Maison, École, Privé » est renommée aussi (les étiquettes déjà créées gardent leur nom).
- **Saisie rapide** : les mots « privé », « en privé », « perso » ou « personnel » dans la phrase rendent l'élément privé (le mot est retiré du titre). Un rendez-vous ouvre le formulaire déjà réglé sur Privé.
- **Saisie rapide, pastilles** : les pastilles (date, heure, priorité, Privé…) s'affichent juste sous le champ, alignées avec lui, sans décaler le reste de l'écran.
- **Recherche** : cliquer sur un résultat reste dans l'affichage courant de l'onglet Tâches. Dans Semaine ou Mois, on arrive sur la semaine ou le mois de l'élément avec son jour encadré ; dans Aujourd'hui ou Toutes, la bulle est repérée par un cadre vert qui reste jusqu'au prochain clic ailleurs que sur elle ou dans la fiche (Fermer ne l'efface pas) ; la fiche s'ouvre par-dessus. Depuis un autre onglet : son thème, sinon son jour dans le calendrier, sinon Toutes.
- **Aujourd'hui : rubrique « Plus tard »** (remplace « Cette semaine ») : une carte avec tout ce qui n'est pas pour aujourd'hui, tâches, listes, notes et événements datés à venir. Ce qui n'a pas de date forme la carte « Sans date ».
- **Mobile** : bulles plus compactes (moins de marge, texte et pastilles un peu plus petits, sans que rien ne dépasse de la bulle).
- **Réglages > Affichage > Taille d'affichage** : Petit, Moyen (taille actuelle, par défaut) ou Grand ; agrandit ou réduit tout le contenu, et suit l'utilisateur sur ses appareils.
- **Réglages** : onglet à part. Sur PC, le bouton « Réglages » du menu de gauche ; sur téléphone, un onglet « Réglages » dans la barre du bas. L'engrenage de la barre du haut est supprimé.
- **Aujourd'hui sans habitudes** : la rubrique « Habitudes » et la carte « habitudes faites » sont retirées de l'onglet Tâches > Aujourd'hui ; les habitudes restent dans leur onglet.
- **Aujourd'hui en colonnes** : En retard (avec, juste dessous, Sans date), Aujourd'hui et Plus tard s'affichent côte à côte sur PC (une seule colonne sur téléphone). Terminées aujourd'hui reste dessous. La zone prend toute la largeur et, dans les colonnes, icônes, pastilles et avatars sont réduits pour laisser la place aux textes (titres sur une ligne). Depuis la 0.3.18, le jour même, les éléments en retard sont dans la carte « Aujourd'hui » : la colonne « En retard » n'apparaît que sur un autre jour.
- **Semaine et Mois** : pleine largeur comme Aujourd'hui (cases du mois plus hautes, colonnes de la semaine avec icônes réduites).
- **Téléphone, colonnes** : Aujourd'hui et Toutes forment une seule liste verticale ; dans Semaine, les 7 jours tiennent côte à côte dans la largeur de l'écran et chaque jour n'affiche que le nombre de ses éléments ; un clic sur le jour affiche le détail en dessous. Au-dessus de 600 px de large (tablette), Aujourd'hui tient en grille.
- **Fiche en lecture seule** : un clic sur un élément (tâche, note, liste, événement) affiche son contenu avec le titre, l'importance, la date et les détails. On y coche et décoche les éléments d'une liste. Le formulaire s'ouvre seulement avec « Modifier ». Pas de voile sur l'écran derrière la fiche.
- **Bulles** : l'heure s'affiche après le titre et l'icône du type reste à gauche. Les éléments d'une liste à cocher n'apparaissent plus dans la bulle : ils sont dans la fiche, quand on clique, avec un champ « + Ajouter un élément » (Entrée pour valider). Chaque élément est une bulle, et les éléments d'un groupe sont réunis sur une seule carte (Aujourd'hui, En retard, À venir, Priorités, cartes de thèmes).
- **Cartes de thèmes** : les sous-thèmes (et leurs sous-thèmes) passent avant les éléments. Une liste à cocher n'affiche pas ses éléments sur la carte (seulement « 2/4 ») : on les voit et on les coche dans la fiche.
- **Glisser-déposer** : image qui suit le doigt ou la souris, repère d'insertion animé, mouvement synchronisé avec l'écran.
- **Téléphone, Aujourd'hui et Toutes** : une seule liste, groupes les uns sous les autres (En retard, Aujourd'hui, Plus tard ou À venir, Sans date) ; les colonnes côte à côte restent sur PC. « Toutes » est pleine largeur même vide.
- **Toutes en colonnes** (comme Aujourd'hui) : En retard avec Sans date dessous, Aujourd'hui, À venir ; tâches, listes, notes et événements y sont réunis. Cet onglet « Toutes » a été supprimé ensuite (voir « Le récap »).
- **Semaine et Mois sur téléphone** : chaque jour n'affiche que le nombre d'éléments. Mois : un appui ouvre une fenêtre du jour (qui se superpose à la fiche d'un élément) ou la liste en bas, au choix dans Réglages > Détail d'un jour du mois sur téléphone. Semaine : la liste du jour s'affiche toujours en bas. On change de semaine ou de mois en glissant le doigt. Titre, mois et boutons tiennent sur une ligne.
- **Filtres** : boutons Étiquette et Pour (une seule ligne) dans Aujourd'hui, Semaine, Mois, Toutes, Priorités et Thèmes, avec le même filtre partout. Sur téléphone, un bouton rond « Filtre » (icône d'entonnoir) est posé au-dessus du bouton +.
- **Code couleurs des bulles** : bouton « Couleurs » (PC) ou rond à palette au-dessus du filtre (téléphone), aussi dans Réglages. Trois codes : Types d'éléments (par défaut : tâche verte, note orange, liste violette, événement bleu), Priorités (la priorité choisie dans la fiche : haute rouge, moyenne orange, basse jaune clair, aucune gris) et Thèmes (couleur du thème de la bulle). Il s'applique à toutes les bulles, y compris les cartes de thèmes et de sous-thèmes.
- **Priorité pour tout** : le choix Aucune / Basse / Moyenne / Haute est proposé pour une tâche, une liste, une note et un événement, avec les couleurs rouge, orange, jaune clair et gris.
- **Priorités sur téléphone** : les cartes s'empilent dans l'ordre Haute, Moyenne, Basse, Aucune.
- **Onglet Thèmes sur téléphone** : un premier appui affiche « Tous les thèmes » ; un appui de plus sur « Thèmes » ouvre l'arbre des thèmes et sous-thèmes, un troisième le referme.
- **Fenêtres superposées** : fermer la fiche d'un élément ouverte au-dessus de la fenêtre d'un jour ne ferme que la fiche. Un clic en dehors ferme seulement la fenêtre du dessus.
- **Correction** : au lâcher d'un glissement, le dernier survol est pris en compte (le déplacement visait parfois la mauvaise cible).
- **Jours fériés** : calculés automatiquement (France, ou La Réunion avec le 20 décembre), choix dans Réglages > Affichage. Ils s'affichent dans le mois et la semaine du calendrier (nom et fond teinté), dans la liste du jour choisi et dans Aujourd'hui.
- **Fabrication automatique** : envoyer une étiquette « vX.Y.Z » sur GitHub lance la fabrication des installateurs, sans cliquer sur « Run workflow ».
- **Semaine et Mois sur téléphone** : comme sur PC, avec les bulles et leur texte (une seule ligne, « heure puis nom », coupée par … si trop longue) ; plus de simples nombres.
- **Jours fériés** : seul le nom du jour, en rouge, juste sous la date (mois, semaine, liste du jour, Aujourd'hui), avant les éléments.
- **Priorité simple** : elle se choisit à la création, se modifie dans la fiche, et ne dépend jamais de la date d'échéance. Le code couleurs « Priorités » suit ce choix.
- **Bulles de la semaine et du mois** : entièrement remplies de leur couleur (fond et contour), comme dans Aujourd'hui et Toutes.
- **Intensité des couleurs** : Réglages > Affichage > Intensité des couleurs (Douce par défaut, Moyenne, Forte) rend les bulles plus ou moins colorées, partout ; plus le fond est marqué, plus les textes et petits éléments des bulles sont foncés.
- **Version 0.3.4** (17 décembre 2026) : regroupe toutes les différences ci-dessus depuis 0.2.0.
- **Types d'événements** : « Événement » est remplacé par Rendez-vous (bleu), Anniversaire (fuchsia, icône cadeau) et Sortie (marron). Les anciens événements deviennent des sorties. Recherche, fiche, saisie rapide et dictée les reconnaissent.
- **Anniversaires** : répétition annuelle par défaut (29 février : le 28 les années non bissextiles). Nouvel onglet Anniversaires : liste triée par date (le prochain d'abord) ou de A à Z, avec âge et délai. Dans Le récap, « Plus tard » n'affiche que le prochain anniversaire de chacun, dans la durée choisie (Réglages > Affichage : 14, 30 ou 60 jours).
- **Formulaire de création unifié** : pour tous les types, Titre, Visibilité, Date, Heure de début et de fin, Qui participe (tout le monde sélectionné ; le premier appui sur une personne désélectionne les autres), Étiquette, Thème, Priorité, Répétition (sauf notes), Rappel. Les dates sont vides par défaut. Les boutons Annuler/Enregistrer restent visibles en bas, au-dessus du clavier sur téléphone. Les tâches peuvent concerner plusieurs personnes.
- **Répétition des événements** : rendez-vous et sorties se répètent ; les occurrences ne se déplacent pas.
- **Le récap** : « Toutes » est supprimé, « Aujourd'hui » devient « Le récap » (En retard, Aujourd'hui, Plus tard, Sans date, côte à côte). Glisser une bulle d'une carte à l'autre change sa date (Plus tard = demain, Sans date retire la date, jamais vers En retard) ; réorganiser n'est permis que dans Aujourd'hui et Sans date. Bouton « Types » dans En retard (tâches et listes par défaut). Depuis la 0.3.18, le jour même, « En retard » est intégré à la carte « Aujourd'hui », avec son bouton « Types ».
- **Filtre par type** d'élément (Tâches, Listes, Notes, Rendez-vous, Anniversaires, Sorties).
- **Bulles** : rond de validation sans coche, juste à côté de l'icône, sans trait de séparation.
- **Téléphone** : maquette au format Galaxy S24+ ; barre d'onglets défilante ; boutons flottants (+, filtre, couleurs) déplaçables en maintenant « + » (vague), sans passer sur les onglets.
- **Version 0.3.5** (18 décembre 2026) : regroupe ces changements.
- **Thèmes et visibilité** : avec « Privé » seuls les thèmes privés s'affichent (menu et cartes), avec « Famille » seuls les thèmes partagés.
- **Le récap** : la carte « En retard », affichée quand on regarde un autre jour, reste visible même vide (« Rien en retard »).
- **Bouton « + » du téléphone** : se déplace jusqu'au bord de l'écran et jusqu'au début de la barre d'onglets ; près du haut, le filtre et les couleurs passent en dessous ; le doigt ne fait plus défiler la page pendant le déplacement.
- **Version 0.3.6** (18 décembre 2026) : ces trois corrections.
- **Visibilité par défaut** : à la création (éléments, habitudes, thèmes, sous-thèmes, saisie rapide), elle suit le choix affiché : Tout → Famille, Privé → Privé, Famille → Famille. Exception : « Nouvel anniversaire » propose toujours Famille.
- **Version 0.3.7** (18 décembre 2026) : visibilité par défaut.
- **Destinataires** : un élément privé n'a pas de destinataire et affiche « Privé » avec le cadenas à l'endroit des pastilles de personnes ; un élément partagé sans choix précis affiche tous les membres du foyer (bulles, fiche, onglet Famille).
- **Version 0.3.8** (18 décembre 2026) : destinataires et cadenas.
- **Filtres Type et Thème** : le filtre propose, dans cet ordre, Type, Personne, Thème, Étiquette (PC et menu du téléphone). Le filtre par thème inclut les sous-thèmes ; l'onglet Thèmes n'affiche que la carte concernée. Icônes : Type = étiquette, Thème = couches empilées.
- **Version 0.3.9** (18 décembre 2026) : filtres Type et Thème.
- **Numéro de version** : affiché en bas des Réglages (injecté par vite.config.js depuis package.json), pour vérifier qu'un appareil a bien la dernière version.
- **Version 0.3.10** (18 décembre 2026) : numéro de version visible.
- **Couleurs des types** : réglage de la couleur de chaque type d'élément (10 couleurs lisibles) ; légende du calendrier retirée.
- **Bouton Annuler** : après avoir terminé, supprimé ou déplacé un élément ; durée réglable (3 s par défaut, 5 au maximum).
- **Priorités** : cartes « Urgent et important », « Urgent mais pas important », « Important mais pas urgent », « Ni urgent ni important », chacune avec son bouton Ajouter. Tout élément sans priorité est dans la dernière. Les cartes affichent aussi les notes, les rendez-vous, sorties et anniversaires à venir (prochaine date seulement). La fiche propose les mêmes quatre noms. Les bulles portent un repère : un éclair rouge (urgent et important), orange (urgent) ou jaune (important), ou rien.
- **Onglets** : nouvel ordre par défaut (réinitialisé une fois), onglets déplaçables au doigt sur téléphone (maintien 0,4 s).
- **Nouveautés** : fenêtre affichée à la première ouverture après une mise à jour (src/core/novelties.js, à compléter à chaque publication).
- **Rangement automatique** : ce qu'on crée dans un thème ou une étiquette ouverts y est rangé.
- **Thèmes** : icônes en dossiers, cartes en trois styles (bandeau, épuré, tout en couleur), sous-thèmes qui se plient, éléments en bulles complètes, page d'un thème sans les éléments des sous-thèmes.
- **Réglages** : rangés en six rubriques avec recherche ; choix par défaut proposé en premier ; jours fériés de La Réunion par défaut ; taille « Petit » et couleurs « Forte » par défaut.
- **Tâches terminées** : affichées par défaut, dans leur carte, à la fin ; période « Le jour même » par défaut ; toujours affichées dans la semaine et le mois ; bouton « Terminées » des filtres qui bascule d'un toucher.
- **Récap** : résumé (tâches à faire, rendez-vous, sorties, anniversaires) en haut du récap, de la semaine et du mois ; flèches pour changer de jour et bouton Aujourd'hui.
- **Filtres** : Type, Pour, Thème et Étiquette à choix multiples.
- **Dictée vocale** : le micro ne s'arrête que si on réappuie dessus.
- **Version 0.3.11** (19 décembre 2026) : toutes les modifications ci-dessus.
- **Comparaison avec l'original** : `tests/equivalence.spec.js` est mis en veille, car l'apparence et la navigation ont changé volontairement.
- **Invitation par code** au lieu du bouton « Partager » de Claude.
- **Commentaires** : deux commentaires écrits en même temps sont gardés tous les deux ; avant, l'un pouvait effacer l'autre.
- **Formulaires** : seuls les champs modifiés sont envoyés. Si l'élément a été supprimé entre-temps par quelqu'un d'autre, un message le signale.
- **Import** : une fenêtre « Qui est qui ? » relie les anciens membres aux nouveaux.
- **Sauvegarde** : elle contient aussi le prénom et la couleur des membres.
- **Commentaires sur les bulles** (0.3.11) : une icône commentaire sur chaque bulle permet de lire, écrire et supprimer ses commentaires sans ouvrir la fiche.
- **Onglets du téléphone** (0.3.11) : en maintenant un onglet de la barre du bas puis en le glissant, on change l'ordre des onglets.
- **Nouveautés** (0.3.12) : Réglages > « Voir les nouveautés », sous le numéro de version, relit la liste à tout moment.
- **Priorités** (0.3.12) : les rendez-vous, sorties, anniversaires à venir et les notes apparaissent aussi dans les quatre cartes.
- **Bulles** (0.3.13) : personnes, icône commentaire et éclair de priorité sont alignés à droite, au même endroit ; sur téléphone, le bouton « + » va jusqu'aux bords et à la barre des onglets, aussi avec un texte agrandi ou réduit.
- **Liste à cocher rouverte** (0.3.14) : si on la termine par erreur puis la rouvre, tous ses éléments sont de nouveau décochés.
- **Titres longs** (0.3.15) : Réglages > « Titres longs dans les bulles » : tout afficher, ou raccourcir avec « … » pour garder le titre sur une ligne avec les icônes de droite. Les bulles étroites ne coupent plus rien ni ne débordent (contrôle automatique ajouté).
- **Commentaire par case** (0.3.16) : dans la fiche d'une liste à cocher, chaque case a son icône commentaire  ; les commentaires restent quand on coche, termine, rouvre ou modifie.
- **Style des blocs** (0.3.17) : Réglages > « Style des blocs » (réglage de chaque utilisateur) : en-tête plein de couleur (par défaut), bloc blanc avec liseré, ou titre sur le fond de la page ; « Tout en couleur » reste possible pour les thèmes. Il s'applique aux thèmes, aux priorités et aux colonnes du récap. À la première ouverture après la mise à jour, un écran propose le choix avec un aperçu (une seule fois, dans le profil de l'utilisateur ; `?bloc=1` le force dans la maquette ; il est masqué pour les tests automatiques). Règle de construction : `--bc` donne la couleur du bloc, voir la fin de `src/styles/components.css`.
- **Couleurs des priorités** (0.3.17) : haute rouge plus foncé, moyenne orange, basse bleue (au lieu de jaune), aucune grise, partout (éclair, menus, cartes).
- **Fiche d'un élément** (0.3.17) : « Terminer » est un rond à droite du titre (vide = à faire, plein vert = terminé). Une barre flottante en bas réunit Retour, Commentaires (avec leur nombre), Modifier et Supprimer, pour tous les types d'éléments ; la suppression demande une confirmation et passe par la corbeille.
- **Transformer un élément de liste** (0.3.17) : le bouton ⇄ de chaque case, dans la fiche, la transforme en tâche, liste à cocher, note, rendez-vous, sortie ou anniversaire, avec « Annuler ». Sont repris : thème, destinataires, visibilité, échéance (la date du jour pour un événement sans échéance) et les commentaires de la case. Ne sont pas repris : priorité, heure, lieu, répétition, rappel, étiquette, notes. Coché, l'élément devient une tâche terminée.
- **Liste à cocher sur Android** (0.3.17) : la touche « Suiv » du clavier ajoute un nouvel élément.
- **Version 0.3.17** (21 décembre 2026) : les quatre changements ci-dessus plus la fiche. Tests : `tests/mobile.spec.js` mis à jour pour la nouvelle fiche.
- **Carte « En retard » intégrée à « Aujourd'hui »** (0.3.18) : sur le jour même, les éléments en retard sont en haut de la carte « Aujourd'hui » (la carte « En retard » à part n'existe plus qu'en regardant un autre jour). Ils ont un contour rouge, le titre sur fond rouge clair, « En retard » et leur date à droite du titre. Les éléments déjà terminés d'un jour passé n'y apparaissent plus. Même affichage dans Priorités, Thèmes et Étiquettes.
- **Bouton retour du téléphone** (0.3.18) : il ferme un menu ou une fenêtre ouverte, puis revient à l'écran précédent de l'application ; sur l'écran de départ il demande d'appuyer une seconde fois pour quitter (`src/input/backbutton.js`).
- **Glisser entre Récap, Semaine et Mois** (0.3.18, téléphone) : à gauche = onglet suivant, à droite = précédent, sur la barre des trois onglets et dans le Récap hors des bulles.
- **Filtre** (0.3.18) : le bouton flottant « Filtre » (téléphone) et le bouton « Filtres » (PC) ouvrent une même fenêtre rangée par sections avec icônes (Type, Pour, Thème, Étiquette, Affichage). Thèmes en une ligne chacun avec leurs sous-thèmes dépliables et leur couleur ; « Tout effacer » efface et ferme. Une pastille rouge donne le nombre de filtres actifs ; sur PC les filtres actifs sont des puces à retirer. Le filtre Type et le filtre Thème allument maintenant le bouton. Le bouton flottant « Couleurs » ouvre une fenêtre à trois choix avec icônes.
- **PC : pleine largeur et boutons à gauche** (0.3.18) : tous les onglets prennent toute la largeur (les Anniversaires sont en colonnes, avec un titre par mois ou par lettre) ; les boutons de la barre du haut, de la ligne du filtre et de la ligne de la date sont rassemblés à gauche.
- **Barre du haut** (0.3.18) : le bouton Privé/Famille est supprimé (un élément est privé seulement quand l'onglet « Privé » est choisi) et le champ de saisie rapide est replié derrière une icône clavier, à côté de la loupe et du micro (touche n pour l'ouvrir).
- **Boutons d'ajout harmonisés** (0.3.18) : « Nouveau » seul en haut ; dans chaque carte, « + Ajouter aujourd'hui », « Ajouter à cette date », « Ajouter à cette priorité », « Ajouter à ce thème » ou « sous-thème », « Ajouter à cette étiquette » ; « Ajouter une habitude » dans Habitudes.
- **Corbeille des bulles retirée** (0.3.18) : on supprime depuis la fiche (« Supprimer », deux appuis), avec « Annuler » juste après (ajouté pour la fiche).
- **Menus et taille d'affichage** (0.3.18) : les menus d'ajout s'ouvrent maintenant au bon endroit avec les tailles d'affichage Petit et Grand.
- **Version 0.3.18** (24 décembre 2026) : les changements ci-dessus. Tests : `tests/helpers.js` (`qopen`, `delRow`), `foyer`, `parcours`, `pwa` et `mobile` adaptés (saisie rapide repliée, suppression par la fiche, boutons d'ajout, glisser de thèmes).
- **Menu + sur téléphone** (0.3.19) : une fenêtre en bas d'écran propose tous les éléments (Tâche, Liste à cocher, Note, Rendez-vous, Anniversaire, Sortie) avec leur couleur, puis Rechercher, Dicter et Écrire. La barre de saisie n'apparaît que pendant l'écriture ou la dictée. Habitudes et étiquettes se créent dans leur onglet ; « Nouveau thème » est en haut de l'onglet Thèmes.
- **Glissés sur téléphone** (0.3.19) : « Terminer » ou « Demain » apparaît en glissant une tâche ; semaines, mois et onglets suivent le doigt ; l'élément déplacé reste au-dessus du doigt et l'écran défile près des bords.
- **Fenêtres et thèmes** (0.3.19) : une fenêtre reste ouverte si le clic a commencé à l'intérieur ; la suppression d'un thème se confirme ou s'annule avec « Annuler » (plus de disparition au bout de 3 secondes).
- **Bouton retour** (0.3.19) : protection préparée après chaque appui, pour éviter le rechargement de la page sur Android.
- **Version 0.3.19** (24 décembre 2026) : les changements ci-dessus.
- **Période de « Plus tard »** (0.3.20) : le bouton à côté du titre passe de Tout à 7 jours, 1 mois (30 jours), 3 mois (90 jours) ; le choix est mémorisé. Des intertitres séparent les éléments par jour (7 jours), par semaine (1 mois) ou par mois (3 mois et Tout).
- **Version 0.3.20** (24 décembre 2026) : les changements ci-dessus.
- **Liste à cocher ouverte** (0.3.21) : un appui long sur un élément corrige son texte (Entrée ou un toucher ailleurs enregistre, Échap annule, un texte vide garde l'ancien) ; un appui long sur le titre ouvre « Modifier ». À l'ouverture, le clavier ne sort plus tout seul.
- **Version 0.3.21** (25 décembre 2026) : les changements ci-dessus.
- **Correction dans la case** (0.3.22) : après un appui long sur un élément, la case reste en place (avec sa coche) et seul le texte devient modifiable ; un texte long passe à la ligne.
- **Version 0.3.22** (25 décembre 2026) : les changements ci-dessus.
- **Commentaires sur le privé** (0.3.23) : les éléments et les cases de listes privés acceptent aussi des commentaires, visibles seulement par vous.
- **Version 0.3.23** (25 décembre 2026) : les changements ci-dessus.

- **Déplacer dans « Plus tard »** (0.3.24) : glisser un élément (appui long sur téléphone) sur un autre segment change sa date : le jour du segment (7 jours), le même jour de la semaine (1 mois) ou le même jour du mois (3 mois et Tout), toujours après aujourd'hui et dans la période affichée. Seuls les segments qui contiennent déjà un élément apparaissent ; les anniversaires ne se déplacent pas.
- **Rond de validation** (0.3.24) : un peu plus grand dans les bulles (22 px), fond clair et légère ombre, toujours sans dessin de coche.
- **Dictée et saisie rapide : titre nettoyé** (0.3.24) : la date et l'heure reconnues sont retirées du titre, avec « pour », « le » ou « ce ». « Demain soir », « lundi matin » ou « vendredi après-midi » règlent aussi l'heure (19 h, 9 h, 14 h).
- **Dictée et saisie rapide : priorité** (0.3.24) : elle n'est reconnue qu'après le mot « priorité » : « priorité urgent et important », « priorité urgent », « priorité important » (ou « haute », « moyenne », « basse »). Sans ce mot, « urgent » et « important » restent dans le titre. La priorité dictée n'est pas reprise pour un rendez-vous, une sortie ou un anniversaire.
