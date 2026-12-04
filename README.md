[readme_du_projet.md](https://github.com/user-attachments/files/35875333/readme_du_projet.md)
# Recettes et listes de courses

Application web full-stack permettant de gérer des recettes de cuisine, un catalogue d'ingrédients et des listes de courses personnelles, avec gestion des rôles (`user` et `admin`) et contrôle strict des accès.

## Stack technique

- **Front-end :** React 19, Vite, React Router, CSS
- **Back-end :** Node.js, Express 5, Sequelize, SQLite
- **Sécurité & Authentification :** JWT stocké en cookie `HttpOnly` (`SameSite=Lax`), hachage des mots de passe avec `bcryptjs`, `helmet`, `cors` avec `credentials: true`

## Rôles et fonctionnalités principales

- **Utilisateur (`user`) :**
  - Inscription, connexion et déconnexion.
  - Consultation des recettes publiques et du catalogue global d'ingrédients.
  - Création, modification et suppression de ses propres recettes (visibilité publique ou privée).
  - Gestion de ses listes de courses strictement privées et import des ingrédients d'une recette.
- **Administrateur (`admin`) :**
  - Toutes les actions d'un utilisateur standard.
  - Gestion des comptes utilisateurs (consultation, changement de rôle, suppression).
  - Gestion du catalogue global des ingrédients (ajout, modification, suppression).
  - Modération des recettes.

## Prérequis

- Node.js (v18 ou supérieur recommandé)
- npm
- Git

## Procédure d'installation et de lancement

### 1. Cloner le dépôt

```bash
git clone https://github.com/AdamVasko/Recettes-et-listes-de-courses.git
cd Recettes-et-listes-de-courses
```

### 2. Configurer et lancer le serveur (Back-end)

```bash
cd server
npm install
```

> Si npm affiche un avertissement `install-scripts` concernant `sqlite3`, exécuter la commande suivante pour autoriser l'installation du binaire natif :
> ```bash
> npm install-scripts approve sqlite3
> ```

Créer le fichier de variables d'environnement à partir du modèle fourni :

- **Sous Windows (PowerShell) :**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Sous macOS / Linux / Git Bash :**
  ```bash
  cp .env.example .env
  ```

Ouvrir `server/.env` et renseigner une clé secrète aléatoire pour `JWT_SECRET` (les autres valeurs par défaut fonctionnent directement en local) :

```env
PORT=3001
CLIENT_URL=http://localhost:5173
JWT_SECRET=votre_cle_secrete_longue_et_aleatoire
NODE_ENV=development
```

Initialiser la base de données SQLite avec les données de test, puis démarrer le serveur :

```bash
npm run seed
npm run dev
```

Le serveur est accessible sur `http://localhost:3001` (vérification possible via `http://localhost:3001/api/health`).

### 3. Installer et lancer le client (Front-end)

Dans un second terminal, depuis la racine du projet :

```bash
cd client
npm install
npm run dev
```

L'application est accessible sur `http://localhost:5173`.

## Comptes de test (générés par le seed)

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| Admin | `admin@example.com` | `admin123` |
| User | `alice@example.com` | `user123` |

## Architecture du projet

```text
Recettes-et-listes-de-courses/
├── client/
│   └── src/
│       ├── components/   # Navbar, ProtectedRoute, ConfirmModal (composant générique)
│       ├── context/      # AuthContext (gestion de session)
│       ├── pages/        # Pages Auth, Accueil, Recettes, Listes, Administration
│       └── services/     # Client HTTP fetch (api.js)
└── server/
    ├── config/           # Configuration Sequelize / SQLite
    ├── controllers/      # Logique métier et contrôles de propriété
    ├── middleware/       # requireAuth et requireAdmin
    ├── models/           # Modèles et relations (User, Ingredient, Recipe, ShoppingList...)
    ├── routes/           # Routes API REST
    ├── index.js          # Point d'entrée Express
    └── seed.js           # Script d'initialisation de la base
```

## Endpoints principaux de l'API

- **Authentification :** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Utilisateurs (Admin) :** `GET /api/users`, `PATCH /api/users/:id/role`, `DELETE /api/users/:id`
- **Ingrédients :** `GET /api/ingredients`, `POST / PUT / DELETE /api/ingredients/:id` (Admin)
- **Recettes :** `GET /api/recipes`, `GET /api/recipes/mine`, `GET /api/recipes/:id`, `POST / PUT / DELETE /api/recipes/:id`
- **Listes de courses (Privé) :** `GET / POST / PUT / DELETE /api/shopping-lists`, gestion des articles et import depuis une recette

## Vidéo de démonstration

- Lien public permanent : `[À compléter avant le rendu - YouTube non répertorié ou Google Drive public]`

## Équipe M

- Membre 1 : `Amjad AMAGOUR` — Socle, Authentification, Administration
- Membre 2 : `Adam TISS` — Ingrédients et Recettes
- Membre 3 : `Vikash SRIKANTHAN` — Listes de courses
