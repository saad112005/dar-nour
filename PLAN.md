# PLAN — Dar Nour (boutique d'artisanat marocain en 3D)

## 0. Concept
- [x] Thème : artisanat marocain de Fès (lanternes, théières, tajines, vases, poufs, plateaux)
- [x] Identité : nuit indigo `#0E1A2B`, laiton `#C8963E`, terre cuite `#B5523B`, zellige `#1F6F5C`, crème `#F5EBDD` — Cormorant Garamond + Inter

## 1. Initialisation
- [x] Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- [x] Dépendances : React Three Fiber, drei, framer-motion, Prisma, Auth.js, Zod, zustand
- [x] PLAN.md, .env.example, .gitignore (jamais de .env commité)
- [x] Premier commit

## 2. Base de données (MongoDB Atlas + Prisma 6)
> Changement en cours de route : MongoDB Atlas à la place de Neon/PostgreSQL (demande du client). Prisma 7 ne gère pas MongoDB → Prisma 6.
- [x] Schéma : User, Category, Product, Variant, CartItem, Order, OrderItem
- [x] Client Prisma singleton
- [x] Script de seed : 4 catégories, 14 produits, variantes, compte admin de démo
- [ ] `prisma db push` (index MongoDB) dans le build Vercel

## 3. API REST (Route Handlers)
- [x] GET /api/products (filtres catégorie, prix, recherche, tri) · GET /api/products/[slug]
- [x] GET / POST /api/cart (utilisateur connecté)
- [x] GET / POST /api/orders (utilisateur connecté, paiement simulé, stock vérifié)
- [x] POST /api/auth/register + Auth.js (Credentials + bcrypt, JWT)
- [x] Admin : CRUD /api/admin/products, GET /api/admin/orders, PATCH statut
- [x] Validation Zod + erreurs JSON homogènes + bons codes HTTP

## 4. 3D
- [x] Modèles procéduraux (LatheGeometry + textures canvas) : lanterne, théière, vase, tajine, pouf, plateau, bol
- [x] Scène héro : lanterne ajourée qui tourne, suit la souris, projette ses motifs en ombres
- [x] Viewer produit : OrbitControls, zoom, changement de variante en temps réel
- [x] Perf : lazy loading, Suspense, dpr adaptatif, PerformanceMonitor, ombres réduites sur mobile
- [x] Loader + fallback SVG si WebGL indisponible

## 5. Pages
- [x] Accueil (héro 3D, sélection, catégories, savoir-faire)
- [x] Catalogue : filtres + recherche
- [x] Fiche produit
- [x] Panier persistant (localStorage + synchro base si connecté)
- [x] Checkout + confirmation
- [x] Connexion / inscription / compte (historique des commandes)
- [x] Dashboard admin (produits CRUD + commandes)

## 6. Qualité
- [x] `npm run lint` et `npm run build` sans erreur après chaque étape

## 6 bis. Séparation front / back (demande du client)
- [x] `back/` : API Express 5 + Prisma + MongoDB (routes catalog, users, cart, orders, admin)
- [x] `front/` : Next.js + 3D, données via le back (proxy `/api/*` + client serveur)
- [x] Session Auth.js partagée : le back déchiffre le cookie JWT (même AUTH_SECRET)
- [x] helmet + limitation de débit sur l'inscription

## 7. Déploiement
- [x] Repo GitHub public
- [ ] 2 projets Vercel (front + back) + variables d'environnement
- [ ] Base de production : `prisma db push` + seed
- [ ] `vercel --prod` → URL finale
- [ ] Vérification en ligne : pages, API, connexion, commande

## 8. Documentation
- [x] README.md pro
