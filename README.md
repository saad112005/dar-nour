# Dar Nour — l'artisanat marocain en 3D

![Scène héro : lanterne ajourée projetant ses étoiles](docs/hero-lanterne.png)

**Dar Nour** (« la maison de la lumière ») est une boutique e-commerce complète d'artisanat de Fès :
lanternes en laiton ajouré, théières berrad, tajines de Safi, vases berbères, poufs brodés.
Chaque pièce s'explore en **3D temps réel** : on la tourne, on zoome, on change sa finition et la couleur
se transforme en direct.

Tous les modèles 3D sont **générés en code** (profils de révolution `LatheGeometry`, tubes, textures
dessinées sur `<canvas>`) : aucun fichier `.glb` à télécharger, des pages légères.

![Les 14 modèles procéduraux](docs/modeles-3d.png)

## Points forts

- **Scène héro** : une lanterne suspendue, éclairée de l'intérieur, qui tourne et se balance vers la souris.
  Ses ajours (alphaMap + `customDistanceMaterial`) laissent passer la lumière ponctuelle : de vraies
  ombres projetées en forme d'étoiles sur le mur et le sol.
- **Viewer produit** : OrbitControls (rotation, zoom, limites), ombre de contact, transition douce entre variantes.
- **Performance** : chargement différé de three.js (`next/dynamic`, pas de SSR), `PerformanceMonitor` + `AdaptiveDpr`,
  ombres réduites sur mobile, géométries et textures libérées au démontage.
- **Résilience** : loader pendant l'initialisation, fallback SVG si WebGL est absent ou si la scène plante
  (les vignettes du catalogue sont générées à partir des mêmes profils que la 3D).
- **Next.js 16 + Cache Components** : chaque page est pré-rendue en squelette statique, les données
  (venues de l'API Express) arrivent en streaming dans des `<Suspense>`.

## Architecture : deux applications séparées

```
dar-nour/
├── back/    API REST — Express 5 + Prisma + MongoDB Atlas   (port 4000)
└── front/   Site — Next.js 16 + React Three Fiber + Auth.js (port 3000)
```

```
Navigateur ──► front (Next.js) ──/api/* (proxy)──► back (Express) ──► MongoDB Atlas
                  │                                    ▲
                  └── Server Components : fetch ───────┘   (cookie de session transmis)
```

- **back/** possède la base : toute la logique métier (catalogue, panier, commandes, admin),
  la validation Zod, le hachage bcrypt, les droits (401 / 403).
- **front/** affiche le site et gère la connexion avec **Auth.js**. Quand on se connecte,
  Auth.js demande au back de vérifier le mot de passe (`POST /api/users/verify`, protégé par une clé partagée).
- La session est un **cookie JWT chiffré** posé par Auth.js. Le back et le front partagent `AUTH_SECRET` :
  le back déchiffre ce cookie lui-même (`@auth/core/jwt`), sans base de sessions.
- Le navigateur n'appelle que le front : `/api/*` est **transmis au back** par un rewrite Next.js
  (même origine, donc pas de problème de CORS ni de cookies tiers).

## Stack

| Couche | Choix |
| --- | --- |
| Back | Express 5 · TypeScript · Prisma ORM 6 · MongoDB Atlas · Zod · bcrypt · helmet · express-rate-limit |
| Front | Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 |
| 3D | three.js · React Three Fiber · @react-three/drei · framer-motion |
| Auth | Auth.js (NextAuth v5) · Credentials email/mot de passe · sessions JWT partagées front ↔ back |
| État client | zustand (panier persistant `localStorage`, synchronisé avec la base une fois connecté) |
| Déploiement | GitHub · Vercel (2 projets : `front/` et `back/`) |

> Le paiement est **simulé** : carte `4242 4242 4242 4242` acceptée, `4000 0000 0000 0002` refusée.

## Installation locale

Prérequis : Node.js 22 et une base MongoDB Atlas (gratuite).

**Terminal 1 — back (port 4000)**
```bash
cd back
npm install
cp .env.example .env        # DATABASE_URL, AUTH_SECRET, INTERNAL_API_KEY…
npx prisma generate
npx prisma db push          # crée les collections et index
npm run db:seed             # 4 catégories, 14 produits, compte admin
npm run dev                 # http://localhost:4000 (rechargement auto avec tsx watch)
```

**Terminal 2 — front (port 3000)**
```bash
cd front
npm install
cp .env.example .env.local  # BACKEND_URL=http://localhost:4000 + même AUTH_SECRET et INTERNAL_API_KEY
npm run dev                 # http://localhost:3000
```

### Variables d'environnement

| Variable | back | front | Rôle |
| --- | :-: | :-: | --- |
| `DATABASE_URL` | ✓ | | MongoDB avec le nom de la base, ex. `mongodb+srv://user:pass@cluster.mongodb.net/darnour` |
| `AUTH_SECRET` | ✓ | ✓ | **Même valeur des deux côtés** : chiffre et déchiffre le cookie de session |
| `INTERNAL_API_KEY` | ✓ | ✓ | Clé partagée pour `POST /api/users/verify` (appel serveur à serveur) |
| `BACKEND_URL` | | ✓ | URL de l'API (proxy `/api/*` et appels serveur) |
| `FRONT_URL` | ✓ | | Origine autorisée en CORS (développement) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | ✓ | | Compte administrateur créé ou mis à jour par le seed |

### Scripts

| Dossier | Commande | Effet |
| --- | --- | --- |
| back | `npm run dev` | API avec rechargement automatique (`tsx watch`, équivalent de nodemon) |
| back | `npm run vercel-build` | Build Vercel : génère le client Prisma, synchronise les index, seed idempotent |
| back | `npm run db:seed` | Seed idempotent (ne remplace pas les produits modifiés dans l'admin) |
| front | `npm run dev` · `npm run build` | Serveur de développement · build de production |
| front | `npm run lint` · `npm run typecheck` | ESLint · TypeScript |

## Arborescence

```
back/
  prisma/schema.prisma   # User, Category, Product, Variant, CartItem, Order, OrderItem
  prisma/seed.ts         # seed idempotent (14 produits réalistes + admin)
  src/index.ts           # point d'entrée (listen en local, export pour Vercel)
  src/app.ts             # Express : helmet, CORS, JSON, cookies, session, routes, erreurs
  src/routes/            # catalog · users · cart · orders · admin
  src/lib/               # prisma · auth (lecture du cookie Auth.js) · errors · validation Zod
front/
  src/auth.ts            # Auth.js : Credentials → vérification par le back
  src/app/               # pages : accueil, boutique, produit, panier, commande, compte, admin
  src/components/three/  # profils, textures canvas, modèles 3D, scènes, coquille (lazy + fallback)
  src/components/admin/  # formulaire produit avec aperçu 3D en direct, tableaux
  src/lib/backend.ts     # client HTTP serveur → API (transmet le cookie de session)
  src/store/cart.ts      # panier zustand persistant
  next.config.ts         # proxy /api/* → back
```

## API REST (back)

Toutes les erreurs ont la forme `{ "error": { "code", "message", "details?" } }`.

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | public | État de l'API |
| GET | `/api/products?category=&min=&max=&q=&sort=&featured=&limit=` | public | Catalogue filtré (prix en DH, tri `featured`, `price-asc`, `price-desc`, `newest`) · `400` si filtre invalide |
| GET | `/api/products/:slug` | public | Fiche produit + variantes · `404` si inconnu |
| GET | `/api/categories` | public | Catégories avec nombre de produits |
| POST | `/api/users` | public | Inscription · `201`, `400`, `409` si e-mail pris (limité en débit) |
| POST | `/api/users/verify` | serveur front | Vérifie des identifiants (bcrypt) · `401` / `403` sans clé interne |
| GET | `/api/users/me` | connecté | Utilisateur de la session |
| GET | `/api/cart` | connecté | Panier du compte · `401` sinon |
| POST | `/api/cart` | connecté | `{ mode: "merge" \| "replace", items: [{ variantId, quantity }] }` |
| GET | `/api/orders` · `/api/orders/:id` | connecté | Historique · détail d'une commande |
| POST | `/api/orders` | connecté | Commande : prix recalculés serveur, stock vérifié en transaction · `201`, `400`, `402` refus de paiement, `409` stock |
| GET | `/api/admin/stats` | admin | Chiffre d'affaires, compteurs, stock faible, dernières commandes · `403` si pas admin |
| GET/POST | `/api/admin/products` | admin | Liste / création (avec variantes) |
| GET/PATCH/DELETE | `/api/admin/products/:id` | admin | Lecture / mise à jour / suppression (`204`) |
| GET | `/api/admin/orders` | admin | Toutes les commandes |
| PATCH | `/api/admin/orders/:id` | admin | Changement de statut |

Côté front, Auth.js expose `/api/auth/*` (connexion, session, déconnexion).

## Choix techniques

- **Prix en centimes** (entiers) pour éviter les erreurs d'arrondi ; le total est toujours recalculé côté serveur.
- **Stock** décrémenté avec une mise à jour conditionnelle (`stock >= quantité`) dans une transaction : pas de survente.
- **Commandes** : chaque ligne garde une copie du nom et du prix, l'historique reste juste si un produit est modifié ou supprimé.
- **Sécurité** : mots de passe hachés (bcrypt) et comparés à temps constant côté back uniquement, en-têtes `helmet`,
  limitation de débit sur l'inscription, redirections post-connexion limitées aux chemins internes,
  chaque page admin (front) et chaque route admin (back) vérifie le rôle côté serveur.

---

Projet de démonstration réalisé par **Saad Boussif** — étudiant à l'ESISA, Fès.
