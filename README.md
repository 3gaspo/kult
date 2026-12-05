# Kult

Kult organise une liste de contenus culturels à lire, regarder ou terminer. Il classe les contenus à traiter selon une priorité calculée et conserve un historique des contenus terminés.

Le nom affiché dans l’application, les favoris et les métadonnées d’installation web est **Kult** ; le nom technique npm est `kult`. Le manifeste est dans `public/manifest.json`, l’icône de l’application dans `public/kult.svg` et le logo des paramètres dans `public/gaspo_logo.svg`.

Les icônes utilisent un canevas de 512 × 512, un fond noir opaque et des formes gris-blanc `#D9D9D9`. Les PNG `public/kult-192.png` et `kult-512.png` sont les exports standard ; `kult-maskable-512.png` (Android) et `kult-apple-touch-icon.png` (Apple, 180 × 180) appliquent la même marge de 10 % par côté, avec un symbole à 80 % de sa taille d’origine. Ils dérivent du SVG et sont référencés par le manifeste et les métadonnées Apple. Après modification du SVG, régénérer ces exports.

## Fonctionnalités

- Types Book, Movie, Series et Other par défaut ; création, renommage, réorganisation et suppression des types avec réaffectation des contenus.
- Titre, auteur ou créateur, date de publication, dates d’ajout et de fin, mots-clés et notes.
- Statuts Backlog, Ongoing et Completed, avec réouverture d’un contenu terminé vers Backlog ou Ongoing.
- Notes de 1 à 5 pour la priorité, la motivation et la longueur ; formule pondérée intégrant aussi fraîcheur et ancienneté.
- Accueil filtré par type ; historique avec recherche sur titre, auteur et mots-clés, filtres et tri.
- Statistiques par période, export CSV et paramètres de formule et d’affichage.
- Thèmes clair et sombre persistants, stockage local ou Firebase.

## Écrans

| URL | Écran |
| --- | --- |
| `/home` | Home : contenus en attente ou en cours et ajout |
| `/history` | History : contenus terminés, recherche et réouverture |
| `/stats` | Statistics |
| `/settings` | Settings : types, formule, affichage, thème, compte et export |

Dans Settings, ouvrez le volet `Content Types`, fermé par défaut, pour afficher et gérer les types de contenu.

La racine `/` redirige vers l’accueil. La connexion s’affiche lorsqu’aucune session n’est active. Les écrans secondaires sont chargés à la demande.

Un tutoriel présente le but de l’app, puis les fonctions principales de ses quatre onglets avec leurs icônes. Il s’ouvre à la première visite de l’accueil après connexion et sa fermeture est mémorisée pour ce compte dans le navigateur. La section Help de Settings regroupe `View tutorial` et `Detailed functionalities`, qui ouvre un guide des parcours et des calculs de l’app.

## Stack et organisation

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, React Router, Lucide et Firebase Authentication / Firestore. Les graphiques sont des composants HTML/CSS propres à Kult.

- [src/pages/](src/pages/) : écrans de l’application.
- [src/providers/](src/providers/) : contexte et fournisseurs locaux/Firebase.
- [src/components/ContentItemModal.tsx](src/components/ContentItemModal.tsx) : création et édition d’un contenu.
- [src/utils/formula.ts](src/utils/formula.ts) : calcul de la priorité effective.
- [src/types.ts](src/types.ts) : modèles, types par défaut et poids initiaux.
- [src/styles/](src/styles/) : imports des styles partagés et styles propres à l’application.

## Installation

Environnement de référence : Node.js 24 et npm. Exécuter les commandes depuis ce dépôt.

```bash
npm ci
npm run dev
```

Le serveur de développement écoute sur le port 3000. Ouvrir `http://localhost:3000`.

## Configuration et données

Sans configuration Firebase complète, Kult utilise des fournisseurs locaux et une session de développement. Avec Firebase, les données sont rattachées au compte connecté.

Le mode local conserve ses données dans le `localStorage` du navigateur, sans synchronisation entre appareils. Sa session de développement n’est pas une authentification distante. Changer de mode de stockage ne transfère pas automatiquement ces données.

Avec Firebase, `Forgot password?` envoie un lien de réinitialisation à l’adresse saisie. Le formulaire indique qu’une adresse est inconnue si Firebase le signale. Lorsque Firebase protège l’existence des comptes, l’accusé de réception reste générique.

`Continue as guest` ouvre une session de test sans compte. Les données et réglages invités restent dans le `sessionStorage` de l’onglet, sans écriture dans Firestore. Ils sont conservés au rechargement et effacés à la fermeture de l’onglet ou après confirmation avec `End guest session` dans Settings.

Pour utiliser Firebase, copier [.env.example](.env.example) vers `.env.local` et renseigner la configuration de l’application web :

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Activer l’authentification email/mot de passe et Firestore dans le projet Firebase concerné. Ces variables sont lues par Vite au démarrage et lors du build : redémarrer le serveur ou reconstruire après une modification. Conserver les fichiers d’environnement locaux hors Git.

Dans Firebase Console → Authentication → Templates → Password reset, renseigner `Kult` dans le champ `Sender name`. [Paramètres du modèle Firebase](https://docs.cloud.google.com/identity-platform/docs/reference/rest/v2/Config#EmailTemplate)

## Commandes et validation

| Commande | Rôle |
| --- | --- |
| `npm ci` | Installer les versions du lockfile, y compris l’archive UI locale |
| `npm run dev` | Lancer le serveur de développement sur le port 3000 |
| `npm run lint` | Vérifier les types avec `tsc --noEmit` |
| `npm run check:ui` | Vérifier l’archive UI, son empreinte, le lockfile et les réexports |
| `npm run build` | Exécuter `prebuild` puis générer le site statique dans `dist/` |
| `npm run preview` | Prévisualiser le dernier build localement |

Aucun script `npm test` n’est défini actuellement ; les contrôles disponibles sont le typage, la vérification du package UI et le build.

## Classement

La priorité effective combine la priorité, la motivation, la préférence pour les contenus courts, la fraîcheur depuis l’ajout et l’ancienneté du backlog. Les pondérations se règlent dans les paramètres. Le score est calculé dans `src/utils/formula.ts` et affiché avec une décimale.

Les dates d’ajout et de fin sont des jours civils locaux. Le formulaire et la complétion rapide renseignent la date locale, et les calculs d’âge et de moyenne mensuelle utilisent le jour enregistré.

L’export disponible dans les paramètres est un CSV. L’application ne propose actuellement pas de restauration de sauvegarde JSON.

## Chargement et données initiales

Un échec de lecture affiche un message bref avec la commande `Reload page`, sans présenter une fausse liste vide. Le rechargement relance la lecture des données existantes. Les échecs d'enregistrement conservent leurs messages et parcours de nouvelle tentative dans le formulaire ou l'action concernés.

Les types Book, Movie, Series et Other sont créés à la première connexion. Une suppression reste enregistrée, y compris celle du dernier type ; les connexions suivantes ne reconstituent pas la liste. Les contenus d'un type supprimé sont réaffectés selon le choix existant ; lorsque le dernier type est supprimé, ils restent conservés avec la mention Uncategorized, sans créer un nouveau type. Il reste possible d'ajouter du contenu sans type quand la liste est vide. Une réinitialisation complète explicite restaure les types initiaux.


Les réglages immédiats signalent la progression et les échecs avec Retry. Les écritures sont ordonnées ; les champs de formule gardent leur saisie en cas d’échec et les modifications partielles préservent les autres préférences.

## Interface partagée

L’application utilise `@3gaspo/app-ui`, actuellement en version 0.1.23, pour la navigation, les titres, dialogues, formulaires, commandes, retours d’état et formats visibles. Inter et Source Sans 3 sont hébergées avec l’application. Source Sans 3 sert au titre portant le nom de l’app, et Inter au reste de l’interface. Les dates affichées utilisent `en-GB` et les heures le format 24 h ; les formats de stockage et d’export restent propres à l’application.

L’archive est incluse dans [vendor/](vendor/) et référencée par `package.json` et `package-lock.json`. Ce dépôt est installable et déployable seul : aucun accès au dépôt source voisin `app-ui` ni à un registre privé n’est nécessaire. Relancer `npm ci` après un pull qui change les dépendances. La vérification du package partagé s’exécute automatiquement avant le build.

## Déploiement

Le site statique est servi par Firebase Hosting depuis `dist/`. [firebase.json](firebase.json) redirige les routes de l’application vers `index.html` et déclare aussi les règles et index Firestore.

Après avoir authentifié la CLI Firebase et sélectionné le bon projet :

```bash
git pull
npm ci
npm run build
firebase deploy --only hosting
```

Ajouter `--project ID_DU_PROJET` si aucun projet n’est sélectionné. Un `firebase deploy` sans restriction peut aussi publier les règles et index Firestore déclarés. Un retour à une version conservée dans l’historique Firebase Hosting restaure le site, pas les données.

## Corrections du 28 novembre 2026

L’accueil propose Uncategorized tant que des contenus en attente ou en cours sont conservés sans type, même après la création d’un nouveau type. Ce filtre ne crée aucun type en stockage. Les champs du formulaire de contenu sont associés à leurs libellés.

`Uncategorized` est un regroupement virtuel, visible uniquement lorsqu'il contient des entrées. Il n'apparaît pas dans la gestion des catégories/types et ne peut pas y être créé, modifié ou supprimé. Les anciennes références restent conservées.
