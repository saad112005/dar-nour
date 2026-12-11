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
  (catalogue, session) arrivent en streaming dans des `<Suspense>`.

## Stack

| Couche | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Route Handlers, Cache Components) · TypeScript · Tailwind CSS 4 |
| 3D | three.js · React Three Fiber · @react-three/drei · framer-motion |
| Données | MongoDB Atlas · Prisma ORM 6 |
| Auth | Auth.js (NextAuth v5) · Credentials email/mot de passe · bcrypt · sessions JWT |
| Validation | Zod (côté API et côté formulaires) |
| État client | zustand (panier persistant `localStorage`, synchronisé avec la base une fois connecté) |
| Déploiement | GitHub · Vercel |

> Le paiement est **simulé** : carte `4242 4242 4242 4242` acceptée, `4000 0000 0000 0002` refusée.

## Installation locale

Prérequis : Node.js 20+ et une base MongoDB (Atlas gratuit ou locale en replica set, requis par Prisma).

```bash
git clone https://github.com/saad112005/dar-nour.git
cd dar-nour
npm install
cp .env.example .env        # puis remplir DATABASE_URL et AUTH_SECRET
npx prisma generate
npx prisma db push          # crée les collections et index
npm run db:seed             # 4 catégories, 14 produits, compte admin
npm run dev                 # http://localhost:3000
```

### Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Chaîne MongoDB avec le nom de la base, ex. `mongodb+srv://user:pass@cluster.mongodb.net/darnour` |
| `AUTH_SECRET` | Secret de signature des sessions (`npx auth secret` ou `openssl rand -base64 32`) |
| `NEXTAUTH_SECRET` | Alias accepté de `AUTH_SECRET` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Compte administrateur créé ou mis à jour par le seed |

### Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | `prisma generate` + build de production |
| `npm run vercel-build` | Build Vercel : génère le client, synchronise les index (`db push`), seed idempotent, build |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run db:seed` | Seed idempotent (ne remplace pas les produits modifiés dans l'admin) |

## Architecture

```
prisma/
  schema.prisma          # User, Category, Product, Variant, CartItem, Order, OrderItem
  seed.ts                # seed idempotent (14 produits réalistes + admin)
src/
  auth.ts                # Auth.js : Credentials + bcrypt, rôle dans le JWT
  app/
    page.tsx             # accueil (héro 3D, sélection, catégories, savoir-faire)
    boutique/            # catalogue : filtres catégorie/prix, recherche, tri
    produit/[slug]/      # fiche produit + viewer 3D
    panier/ commande/    # panier, checkout, confirmation
    connexion/ inscription/ compte/
    admin/               # dashboard protégé : stats, CRUD produits, commandes
    api/                 # API REST (Route Handlers)
  components/
    three/               # profils, textures canvas, modèles, scènes, coquille (lazy + fallback)
    admin/               # formulaire produit avec aperçu 3D en direct, tableaux
  lib/
    api.ts               # erreurs JSON homogènes, wrapper de route
    validation.ts        # schémas Zod partagés client/serveur
    products.ts orders.ts cart.ts admin.ts session.ts
  store/cart.ts          # panier zustand persistant
```

## API REST

Toutes les erreurs ont la forme `{ "error": { "code", "message", "details?" } }`.

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| GET | `/api/products?category=&min=&max=&q=&sort=` | public | Catalogue filtré (prix en DH, tri `featured`, `price-asc`, `price-desc`, `newest`) |
| GET | `/api/products/[slug]` | public | Fiche produit + variantes · `404` si inconnu |
| GET | `/api/categories` | public | Catégories avec nombre de produits |
| POST | `/api/auth/register` | public | Création de compte · `201`, `400`, `409` si e-mail pris |
| GET/POST | `/api/auth/[...nextauth]` | public | Auth.js (connexion, session, déconnexion) |
| GET | `/api/cart` | connecté | Panier du compte · `401` sinon |
| POST | `/api/cart` | connecté | `{ mode: "merge" \| "replace", items: [{ variantId, quantity }] }` |
| GET | `/api/orders` | connecté | Historique des commandes |
| POST | `/api/orders` | connecté | Commande : prix recalculés serveur, stock vérifié en transaction · `201`, `400`, `402` refus de paiement, `409` stock |
| GET/POST | `/api/admin/products` | admin | Liste / création (avec variantes) · `403` si pas admin |
| GET/PATCH/DELETE | `/api/admin/products/[id]` | admin | Lecture / mise à jour / suppression (`204`) |
| GET | `/api/admin/orders` | admin | Toutes les commandes |
| PATCH | `/api/admin/orders/[id]` | admin | Changement de statut |

## Choix techniques

- **Prix en centimes** (entiers) pour éviter les erreurs d'arrondi ; le total est toujours recalculé côté serveur.
- **Stock** décrémenté avec une mise à jour conditionnelle (`stock >= quantité`) dans une transaction : pas de survente.
- **Commandes** : chaque ligne garde une copie du nom et du prix, l'historique reste juste si un produit est modifié ou supprimé.
- **Sécurité** : mots de passe hachés (bcrypt), comparaison à temps constant, redirections post-connexion limitées aux chemins internes,
  chaque page et route admin vérifie le rôle côté serveur.

---

Projet de démonstration réalisé par **Saad Boussif** — étudiant à l'ESISA, Fès.
