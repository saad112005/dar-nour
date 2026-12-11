# PLAN — Dar Nour (boutique d'artisanat marocain en 3D)

## 0. Concept
- [x] Thème : artisanat marocain de Fès (lanternes, théières, tajines, vases, poufs, plateaux)
- [x] Identité : nuit indigo `#0E1A2B`, laiton `#C8963E`, terre cuite `#B5523B`, zellige `#1F6F5C`, crème `#F5EBDD` — Cormorant Garamond + Inter

## 1. Initialisation
- [x] Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- [x] Dépendances : React Three Fiber, drei, framer-motion, Prisma, Auth.js, Zod, zustand
- [x] PLAN.md, .env.example, .gitignore (jamais de .env commité)
- [ ] Premier commit

## 2. Base de données (MongoDB Atlas + Prisma 6)
- [x] Schéma : User, Category, Product, Variant, CartItem, Order, OrderItem
- [ ] Client Prisma singleton
- [ ] Script de seed : 4 catégories, 14 produits, variantes, compte admin de démo
- [ ] `prisma db push` (index MongoDB) dans le build Vercel

## 3. API REST (Route Handlers)
- [ ] GET /api/products (filtres catégorie, prix, recherche, tri) · GET /api/products/[slug]
- [ ] GET / POST /api/cart (utilisateur connecté)
- [ ] GET / POST /api/orders (utilisateur connecté, paiement simulé, stock vérifié)
- [ ] POST /api/auth/register + Auth.js (Credentials + bcrypt, JWT)
- [ ] Admin : CRUD /api/admin/products, GET /api/admin/orders, PATCH statut
- [ ] Validation Zod + erreurs JSON homogènes + bons codes HTTP

## 4. 3D
- [ ] Modèles procéduraux (LatheGeometry + textures canvas) : lanterne, théière, vase, tajine, pouf, plateau, bol
- [ ] Scène héro : lanterne ajourée qui tourne, suit la souris, projette ses motifs en ombres
- [ ] Viewer produit : OrbitControls, zoom, changement de variante en temps réel
- [ ] Perf : lazy loading, Suspense, dpr adaptatif, PerformanceMonitor, ombres réduites sur mobile
- [ ] Loader + fallback SVG si WebGL indisponible

## 5. Pages
- [ ] Accueil (héro 3D, sélection, catégories, savoir-faire)
- [ ] Catalogue : filtres + recherche
- [ ] Fiche produit
- [ ] Panier persistant (localStorage + synchro base si connecté)
- [ ] Checkout + confirmation
- [ ] Connexion / inscription / compte (historique des commandes)
- [ ] Dashboard admin (produits CRUD + commandes)

## 6. Qualité
- [ ] `npm run lint` et `npm run build` sans erreur après chaque étape

## 7. Déploiement
- [ ] Repo GitHub public
- [ ] Projet Vercel + variables d'environnement
- [ ] Base de production : `prisma db push` + seed
- [ ] `vercel --prod` → URL finale
- [ ] Vérification en ligne : pages, API, connexion, commande

## 8. Documentation
- [ ] README.md pro
