# Project Vinyl — `project_NodeJs_Dronne-Ruffle`

API REST Node.js/Express adossée à MongoDB pour acheter et vendre des vinyles :
catalogue de vinyles de référence, bibliothèque personnelle, annonces de vente
(`sell spaces`), offres d'achat et messagerie temps réel (Socket.io) entre
acheteurs et vendeurs.

Une instance de **production** est déployée et accessible à l'adresse
<https://vinylle.yanisrff.fr/> (voir [Docker et CI/CD](#docker-et-cicd)).

![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/express-5.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/socket.io-4.x-010101?logo=socketdotio&logoColor=white)
![Licence](https://img.shields.io/badge/licence-GPL--3.0-blue)

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Technologies utilisées](#technologies-utilisées)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Commandes de lancement](#commandes-de-lancement)
- [Structure du projet](#structure-du-projet)
- [Routes de l'API](#routes-de-lapi)
- [Événements WebSocket](#événements-websocket)
- [Modèle de données](#modèle-de-données)
- [Tests](#tests)
- [Docker et CI/CD](#docker-et-cicd)
- [Auteurs](#auteurs)
- [Licence](#licence)

## Fonctionnalités

- Authentification par JWT transmis dans un cookie `token` httpOnly (durée 1 h), rôles `user` / `admin`
- Catalogue de vinyles de référence avec recherche par artiste, album, genre ou combinaison
- Bibliothèque personnelle : ajouter / retirer un vinyle, mettre un vinyle en vente
- Annonces de vente (`sell spaces`) avec état du vinyle et prix, filtres par prix et critères
- Offres d'achat : envoyées en temps réel via WebSocket, acceptées / refusées par le vendeur
  (l'acceptation transfère le vinyle de la bibliothèque du vendeur vers celle de l'acheteur)
- Messagerie temps réel (Socket.io) avec historique exposé en REST, messages pouvant être liés à une offre
- Page de chat web servie en HTML (`GET /chat`, moteur Pug)
- Health check (`GET /health`), réponses d'erreur JSON uniformes (`{ "error": "..." }`, 404 JSON)

## Technologies utilisées

| Rôle | Technologie | Version (package.json) |
| --- | --- | --- |
| Runtime | Node.js | `>=20` (champ `engines`) |
| Framework HTTP | Express | `^5.3.0` |
| Base de données | MongoDB via Mongoose (+ driver `mongodb`) | `^9.13.3` (+ `^7.10.0`) |
| Moteur de templates | Pug | `^3.0.4` |
| Temps réel | Socket.io (client en dev) | `^4.8.4` (+ `socket.io-client ^4.8.4`) |
| Sécurité | bcrypt, jsonwebtoken, cookie-parser | `^6.0.0`, `^9.0.3`, `^1.4.7` |
| Configuration | dotenv | `^18.0.10` |
| Tests | `node:test` (runner intégré à Node) | — |
| Dev | cross-env | `^10.1.0` |

## Prérequis

- Node.js **>= 20** et npm
- Une instance MongoDB (locale, ou via `docker compose up -d` qui démarre Mongo et applique les scripts `initdb/`)

## Installation

```sh
git clone --recurse-submodules https://github.com/YanisRff/project_NodeJs_Dronne-Ruffle.git
cd project_NodeJs_Dronne-Ruffle
cp .env.example .env        # puis éditer .env (voir Configuration)
docker compose up -d         # démarre MongoDB + applique initdb/ (schéma + seed)
npm ci
npm start
```

Le serveur écoute sur le port `3000` par défaut.

## Configuration

Variables d'environnement lues par le code (`process.env.*`) et par Docker Compose :

| Variable | Lu dans | Rôle | Requise |
| --- | --- | --- | --- |
| `MONGO_URL` | `src/config/db.js` | URI de connexion MongoDB (le serveur refuse de démarrer sans elle) | oui |
| `JWT_SECRET` | `src/services/auth.service.js`, `src/middlewares/auth.middleware.js`, `src/sockets.js` | Secret de signature des JWT (HS256) | oui en pratique |
| `PORT` | `index.js` | Port d'écoute du serveur | non (défaut `3000`) |
| `NODE_ENV` | `src/controllers/auth.controller.js` (et `Dockerfile`) | Si `production`, le cookie `token` est marqué `secure` | non |
| `MONGO_USER` / `MONGO_PASSWORD` | `docker-compose.yml` uniquement | Credentials root de l'instance Mongo du compose | oui pour le compose |

Exemple de fichier `.env` (`.env.example` ne contient que les quatre premières lignes) :

```env
MONGO_USER=user
MONGO_PASSWORD=password
MONGO_URL=mongodb://user:password@localhost:27017/project_vinyl?authSource=admin
PORT=3000
JWT_SECRET=change-me
NODE_ENV=development
```

## Commandes de lancement

Scripts réels du `package.json` :

```sh
npm ci          # installation reproductible (package-lock.json)
npm start       # node index.js  -> serveur HTTP + Socket.io
npm test        # node --test    -> suite de tests dans test/
```

Avec Docker :

```sh
docker build -t project-vinyl .
docker compose up -d    # MongoDB uniquement (voir docker-compose.yml)
```

## Structure du projet

```text
project_NodeJs_Dronne-Ruffle/
├── index.js               # point d'entrée : connexion Mongo, serveur HTTP + Socket.io, SIGTERM
├── package.json           # scripts : start = node index.js, test = node --test
├── .env.example
├── Dockerfile             # node:20-alpine, npm ci --omit=dev, EXPOSE 3000
├── docker-compose.yml     # service mongo (mongo:latest) + montage de initdb/
├── collection-nodejs/     # sous-module git : collection de requêtes API (Auth, Library, SellSpaces, Vinyls, PROD)
├── doc/route.md           # documentation des routes (ancienne version, à jour ci-dessous)
├── initdb/
│   ├── 01-schema.js       # création des 5 collections + validateurs JSON Schema + index (mongosh)
│   └── 02-seed.js         # données de démo (vinyles, comptes, annonces, offre, message)
├── public/chat.js         # client navigateur du chat (fetch + Socket.io)
├── src/
│   ├── app.js             # createApp() : express.json, cookie-parser, montage des routeurs, 404/erreurs JSON
│   ├── sockets.js         # createSocketServer() : auth JWT par cookie, rooms user:<id>, événements message/offre
│   ├── models.js          # schémas Mongoose : Account, RefVinylle, SellSpace, Offre, Conversation
│   ├── config/db.js       # connexion Mongoose (MONGO_URL), connect()/close()
│   ├── routes/            # account.route.js, vinyls.route.js, sellspaces.route.js, messages.route.js, offres.route.js
│   ├── controllers/       # auth, library, vinyls, sellspaces, offres
│   ├── services/          # logique métier + erreurs typées (status + message)
│   ├── repository/        # accès données Mongoose
│   └── middlewares/       # requireAuth, requireAdminAuth, checkOwnership, checkOwnershipProposition
├── test/                  # tests node:test (unitaires + intégration, dossier par couche)
└── views/chat.pug         # page de messagerie rendue par GET /chat
```

## Routes de l'API

Toutes les routes sont montées dans `src/app.js`. L'authentification se fait par
cookie `token` (JWT HS256, 1 h) vérifié par le middleware `requireAuth`
(401 `{"error":"Non authentifié"}`). Les erreurs renvoient du JSON
(`{"error":"..."}`), 404 = `{"error":"Not found"}`, 500 = `{"error":"Erreur serveur"}`.

### Routes globales (`src/app.js`)

| Méthode | Chemin | Auth | Description | Réponse |
| --- | --- | --- | --- | --- |
| GET | `/` | non | Message de bienvenue | `200 {"message":"Project Vinyl API"}` |
| GET | `/health` | non | Health check (utilisé par la CI/CD) | `200 {"status":"ok"}` |
| GET | `/chat` | non | Page de messagerie (rendu Pug) | `200` HTML |

### `/api/accounts` (`src/routes/account.route.js`)

| Méthode | Chemin | Auth | Body / params | Description | Réponse |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/accounts/register` | non | `{f_name, l_name, email, password}` (mot de passe : 8 à 72 caractères) | Crée un compte `user`, renvoie le JWT | `201` + cookie `token` (409 si email déjà utilisé) |
| POST | `/api/accounts/login` | non | `{email, password}` | Authentifie, renvoie le JWT | `204` + cookie `token` (401 si invalide) |
| POST | `/api/accounts/logout` | non | — | Supprime le cookie `token` | `204` |
| POST | `/api/accounts/elevate` | `requireAuth` + `requireAdminAuth` | `{email}` | Passe le compte désigné au rôle `admin` | `204` (403 si non admin) |
| GET | `/api/accounts/me` | `requireAuth` | — | Profil de l'utilisateur courant | `200 {user}` |
| GET | `/api/accounts/library` | `requireAuth` | — | Bibliothèque de l'utilisateur (ID de vinyles) | `200 {library}` |
| POST | `/api/accounts/library/add` | `requireAuth` | `{vinyl_id}` ou `{artiste, album, genre}` (crée le vinyle s'il n'existe pas) | Ajoute un vinyle à la bibliothèque | `200 {library}` |
| POST | `/api/accounts/library/remove` | `requireAuth` | `{vinyl_id}` | Retire un vinyle de la bibliothèque | `200 {library}` |
| POST | `/api/accounts/library/sell` | `requireAuth` | `{vinyl_id, price, etat}` | Crée une annonce `SellSpace` pour ce vinyle | `200 {library: <SellSpace créé>}` |
| GET | `/api/accounts/:id` | `requireAuth` | `id` (ObjectId) | Profil d'un compte | `200 {user}` (404 si inconnu) |

### `/api/vinyls` (`src/routes/vinyls.route.js`)

| Méthode | Chemin | Auth | Body / query | Description | Réponse |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/vinyls/display` | non | Filtres **dans le corps JSON** : `vinyl_id`, ou `genre`, `artiste`, `album`, ou une combinaison de 2 ou 3 champs ; sans filtre → tous les vinyles | Recherche dans le catalogue `ref_vinylle` | `200 {vinyls}` (404 si aucun) |
| POST | `/api/vinyls` | `requireAuth` | `{artiste, album, genre}` | Crée un vinyle de référence | `200 {vinyls: <créé>}` |
| POST | `/api/vinyls/update` | `requireAuth` + `requireAdminAuth` | `{vinyl_id, artiste, album, genre}` | Met à jour un vinyle | `200 {vinyls}` |
| DELETE | `/api/vinyls/delete` | `requireAuth` + `requireAdminAuth` | `{vinyl_id}` | Supprime un vinyle | `200 {vinyls}` |

### `/api/sellspaces` (`src/routes/sellspaces.route.js`)

| Méthode | Chemin | Auth | Body | Description | Réponse |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/sellspaces` | non | Sans corps → toutes les annonces. Avec corps JSON → filtres : `_id`, `etat`, `vendeur`, `vinylle`, `price_min`, `price_max` | Liste / recherche d'annonces | `200 [...]` ou `404 {"error":"Not found"}` |
| POST | `/api/sellspaces` | `requireAuth` | `{vinylle, etat, prix}` (`vendeur` = utilisateur courant) | Crée une annonce | `201 <SellSpace>` |
| POST | `/api/sellspaces/update` | `requireAuth` + propriétaire ou admin (`checkOwnership`) | `{_id, ...champs à modifier}` | Modifie une annonce | `200 {message, data}` |
| DELETE | `/api/sellspaces` | `requireAuth` + propriétaire ou admin | `{_id}` | Supprime une annonce | `200 {message, data}` |

### `/api/messages` (`src/routes/messages.route.js`)

| Méthode | Chemin | Auth | Query | Description | Réponse |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/messages` | `requireAuth` | `with=<ObjectId>` (requis), `limit` (1–200, défaut 50) | Historique des messages avec un utilisateur, ordre chronologique | `200 {messages}` (400 si `with` invalide) |

### `/api/offres` (`src/routes/offres.route.js`)

| Méthode | Chemin | Auth | Body | Description | Réponse |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/offres/info` | non | `{offre_id}` | Détails d'une offre (proposition + vinyle peuplés) | `200 {Offre}` |
| POST | `/api/offres/accept` | `requireAuth` + vendeur de l'annonce (`checkOwnershipProposition`) | `{id, offre_id}` (ID de l'offre) | Transfère le vinyle vers la bibliothèque de l'acheteur, supprime l'offre et l'annonce | `200 {Offre}` |
| POST | `/api/offres/refuse` | idem | `{id, offre_id}` | Supprime l'offre | `200 {Offre}` |

### Exemples de requêtes

```sh
# Inscription (pose le cookie "token")
curl -i -c cookies.txt -X POST http://localhost:3000/api/accounts/register \
  -H "Content-Type: application/json" \
  -d '{"f_name":"Jean","l_name":"Dupont","email":"jean@test.fr","password":"motdepasse8"}'

# Connexion
curl -i -c cookies.txt -X POST http://localhost:3000/api/accounts/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean@test.fr","password":"motdepasse8"}'

# Lister les annonces publiques
curl http://localhost:3000/api/sellspaces

# Créer une annonce (authentifié)
curl -b cookies.txt -X POST http://localhost:3000/api/sellspaces \
  -H "Content-Type: application/json" \
  -d '{"vinylle":"<ObjectId du vinyle>","etat":"bon","prix":1500}'

# Historique de messages avec un utilisateur
curl -b cookies.txt "http://localhost:3000/api/messages?with=<ObjectId>&limit=20"
```

## Événements WebSocket

Socket.io est servi sur le même port que l'API (`src/sockets.js`). L'authentification
se fait via le cookie `token` (JWT HS256) ; chaque socket rejoint la room `user:<id>`.

| Événement émis | Payload | Description | Accusé de réception |
| --- | --- | --- | --- |
| `message:send` | `{receiver, content, offre?}` | Envoie un message (400 caractères max), émet `message:new` aux deux rooms | `{ok:true, message}` ou `{ok:false, error}` |
| `message:history` | `{with, limit}` | Historique avec un utilisateur (1–200, défaut 50) | `{ok:true, messages}` |
| `offre:send` | `{proposition, new_prix, content?}` | Crée une offre sur une annonce (remplace l'offre précédente du même acheteur), notifie le vendeur par un message + `message:new` | `{ok:true, message}` ou `{ok:false, error}` |

Événement reçu : `message:new` (payload du message créé).

## Modèle de données

5 collections MongoDB (schémas Mongoose dans `src/models.js`, validateurs et index
dans `initdb/01-schema.js`) :

| Collection | Champs principaux |
| --- | --- |
| `account` | `f_name`, `l_name`, `email` (unique), `h_pwd` (bcrypt, `select:false`), `library` (tableau d'ObjectId `ref_vinylle`), `role` (`user`/`admin`) |
| `ref_vinylle` | `artiste`, `album`, `genre` (`Rock`, `Jazz`, `Electro`, `Rap`, `Classique`, `Pop`), index unique `(artiste, album)` |
| `sell_space` | `vendeur` (ref `account`), `vinylle` (ref `ref_vinylle`), `etat` (`neuf`, `tres-bon`, `bon`, `moyen`), `prix` ≥ 0 |
| `offre` | `new_prix` ≥ 0, `proposition` (ref `sell_space`), `buyeur` (ref `account`) |
| `conversations` | `sender`, `receiver`, `content` (max 400), `offre` (nullable), `date_time` |


```mermaid
erDiagram
    ACCOUNT ||--o{ SELL_SPACE : "vendeur"
    ACCOUNT ||--o{ OFFRE : "buyeur"
    ACCOUNT ||--o{ CONVERSATIONS : "sender"
    ACCOUNT ||--o{ CONVERSATIONS : "receiver"
    REF_VINYLLLE ||--o{ SELL_SPACE : "vinylle"
    SELL_SPACE ||--o{ OFFRE : "proposition"
    OFFRE |o--o| CONVERSATIONS : "offre"

    ACCOUNT {
        objectId _id PK
        string f_name "max 50, requis"
        string l_name "max 50, requis"
        string email "max 100, requis, unique"
        string h_pwd "max 100, requis"
        array library "objectIds (ref vinyles)"
        string role "user | admin"
    }
    REF_VINYLLLE {
        objectId _id PK
        string artiste "max 50, requis"
        string album "max 100, requis"
        string genre "Rock|Jazz|Electro|Rap|Classique|Pop, requis"
    }
    SELL_SPACE {
        objectId _id PK
        objectId vendeur FK "requi"
        objectId vinylle FK "requi"
        string etat "neuf|tres-bon|bon|moyen, requis"
        number prix "int/long >= 0, requis"
    }
    OFFRE {
        objectId _id PK
        number new_prix "int/long >= 0, requis"
        objectId proposition FK "requi"
        objectId buyeur FK "requi"
    }
    CONVERSATIONS {
        objectId _id PK
        objectId sender FK "requi"
        objectId receiver FK "requi"
        string content "max 400, requis"
        objectId offre FK "nullable"
        date date_time "requi"
    }
```
## Tests

```sh
npm test    # node --test : tests unitaires (services, contrôleurs, middlewares) et d'intégration (auth, library, offres, sellspaces, serveur, db)
```

La CI exécute ces tests contre un service MongoDB initialisé avec `initdb/`.

## Docker et CI/CD

- `Dockerfile` : image `node:20-alpine`, `npm ci --omit=dev`, copie `index.js`, `src/`, `initdb/`, `EXPOSE 3000`, utilisateur `node`
- `docker-compose.yml` : service `mongo` (`mongo:latest`, port 27017, base `project_vinyl`, credentials `MONGO_USER`/`MONGO_PASSWORD`, `initdb/` monté dans `/docker-entrypoint-initdb.d`)
- `.github/workflows/node.js.yml` : à chaque push sur `main` / PR / dispatch manuel —
  job `build-test` (Mongo en service, initdb, `npm ci`, `npm test`), puis sur `main` :
  job `docker` (build + push de l'image sur `ghcr.io`, tags `latest` et `sha-<commit>`),
  puis job `deploy` (SSH vers un VPS, `docker compose pull/up`, ré-application des scripts `initdb`, health check `GET /health`)

### Environnement de production

À chaque push sur `main`, le job `deploy` met à jour l'application en production.
L'instance est accessible publiquement à l'adresse :

**https://vinylle.yanisrff.fr/**

- `GET https://vinylle.yanisrff.fr/` → `{"message":"Project Vinyl API"}`
- `GET https://vinylle.yanisrff.fr/health` → `{"status":"ok"}`
- `GET https://vinylle.yanisrff.fr/chat` → page de messagerie

## Auteurs

- [YanisRff](https://github.com/YanisRff) (admin du dépôt)
- [Balblaa](https://github.com/Balblaa) (collaborateur)

## Licence

Voir le fichier [LICENSE](LICENSE) (GNU GPL v3). Note : le champ `license` du
`package.json` déclare « MIT » — incohérence à corriger (voir les notes ci-dessous).

<!--
NOTES DE RÉDACTION (commentaire HTML, invisible au rendu GitHub — à supprimer avant commit si souhaité) :
1. Licence : LICENSE = GPL v3 mais package.json déclare "MIT" → harmoniser.
2. .env.example incomplet : JWT_SECRET (lu dans 3 fichiers) et NODE_ENV manquent.
3. cookies.txt commité à la racine → purger et ajouter au .gitignore.
4. doc/route.md obsolète (routes /Accounts, /drones inexistantes) → réécrire ou supprimer.
5. docker-compose.yml ne contient que le service mongo ; le workflow deploy utilise `docker compose pull app` (compose de prod externe au dépôt).
6. POST /api/offres/accept et /refuse exigent à la fois `id` (middleware checkOwnershipProposition) et `offre_id` (service) dans le body → confirmer.
7. GET /api/sellspaces et GET /api/vinyls/display lisent leurs filtres dans le corps JSON d'un GET ; vinyls.controller.js enchaîne plusieurs res.json sans return (risque de double réponse).
8. POST /api/accounts/library/sell renvoie le SellSpace créé sous la clé `library` → probablement à renommer.
9. cross-env en devDependency mais utilisé par aucun script npm.
10. Clonage du sous-module collection-nodejs : nécessite git clone --recurse-submodules.
-->