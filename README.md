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
- **Bouton « Liste de courses »** retiré de l'onglet Tâches. Une liste se crée avec « Nouvelle tâche » ou en tapant « liste : courses ».
- **Téléphone** : les boutons « Nouvelle tâche », « Nouvelle habitude » et « Nouveau thème » du haut sont retirés, car le bouton flottant + les remplace. « Thème » est ajouté à son menu, aussi sur ordinateur.
- **Priorités** : les quatre cases portent les noms de la matrice d'Eisenhower.
- **Thèmes** : le bloc de progression (terminées, à faire, en retard) est retiré. L'échéance du thème, s'il y en a une, s'affiche au-dessus de son titre.
- **Cartes de thèmes** : elles affichent les éléments en cours ou à venir du thème (6 au maximum), puis chaque sous-thème dans son propre encadré (3 éléments au maximum). Un bouton + permet d'y ajouter directement un élément ou un sous-thème.
- **Couleurs** : la pastille choisie garde sa couleur au lieu de devenir noire.
- **Invitation par code** au lieu du bouton « Partager » de Claude.
- **Commentaires** : deux commentaires écrits en même temps sont gardés tous les deux ; avant, l'un pouvait effacer l'autre.
- **Formulaires** : seuls les champs modifiés sont envoyés. Si l'élément a été supprimé entre-temps par quelqu'un d'autre, un message le signale.
- **Import** : une fenêtre « Qui est qui ? » relie les anciens membres aux nouveaux.
- **Sauvegarde** : elle contient aussi le prénom et la couleur des membres.
