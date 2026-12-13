# Liste des Tickets — Quality Assurance Pro Consulting (`qapro`)

Ce document recense l'ensemble des tickets de réalisation pour la plateforme **Quality Assurance Pro Consulting (`qapro`)**, incluant leur description, leur état d'avancement et les compétences (skills) associées.

---

## Légende des statuts
- ✅ **Terminé (100%)** : Implémenté, vérifié et fonctionnel.
- 🚧 **En cours** : Partiellement implémenté ou en cours de finalisation.
- 📋 **À faire (0%)** : Planifié, non encore démarré.

---

## 1. Infrastructure & Monorepo

| ID | Titre | Description | Avancement | Skills |
| :--- | :--- | :--- | :--- | :--- |
| **INFRA-01** | Initialisation du monorepo pnpm + Turborepo | Configuration de `pnpm-workspace.yaml`, `turbo.json`, scripts racine (`dev`, `build`, `lint`, `typecheck`, `test`, `seed`) et `.gitignore`. | ✅ Terminé (100%) | pnpm, Turborepo, Node.js |
| **INFRA-02** | Configuration partagée (`packages/config`) | Mise en place des configurations partagées ESLint, TypeScript (`tsconfig.json`) et Prettier (`.prettierrc.json`). | ✅ Terminé (100%) | TypeScript, ESLint, Prettier |
| **INFRA-03** | Package partagé (`packages/shared`) | Définition des constantes métier, schémas de validation Zod, des 33 indicateurs Qualiopi V10 et des utilitaires communs. | ✅ Terminé (100%) | TypeScript, Zod |
| **INFRA-04** | Bibliothèque UI partagée (`packages/ui`) | Création des composants React réutilisables entre les applications du monorepo. | ✅ Terminé (100%) | React, TypeScript, Tailwind CSS |
| **INFRA-05** | Pipeline CI/CD GitHub Actions | Automatisation du lint, typecheck, tests et build sur chaque PR/push dans `.github/workflows`. | 🚧 En cours (50%) | GitHub Actions, CI/CD, YAML |

---

## 2. Backend & API (`apps/api`)

| ID | Titre | Description | Avancement | Skills |
| :--- | :--- | :--- | :--- | :--- |
| **API-01** | Serveur Express, configuration & Logger | Mise en place d'Express, gestion des variables d'environnement (`env.ts`), connexion MongoDB (`db.ts`) et logging structuré avec Pino (`logger.ts`). | ✅ Terminé (100%) | Express, TypeScript, Mongoose, Pino |
| **API-02** | Modèles de données Mongoose | Création des schémas et modèles : `User`, `Job`, `Application`, `Profile`, `StaffingRequest`, `Message`, `QualiopiIndicator`, `SelfAssessment`, `SiteAudit`. | ✅ Terminé (100%) | MongoDB, Mongoose, TypeScript |
| **API-03** | Middlewares de sécurité & validation | Implémentation de la validation Zod (`validate.ts`), gestion des erreurs (`errorHandler.ts`), upload de fichiers Multer (`upload.ts`), protection Turnstile (`turnstile.ts`) et authentification JWT (`auth.ts`). | ✅ Terminé (100%) | Express, Zod, Multer, JWT, Cloudflare Turnstile |
| **API-04** | Routes publiques & Offres d'emploi | Endpoints pour la consultation des offres (`jobs.ts`), candidatures, demandes de staffing entreprises et formulaire de contact (`public.ts`). | ✅ Terminé (100%) | REST API, Express, TypeScript |
| **API-05** | Routes Qualiopi & Auto-évaluation | Endpoints dédiés au référentiel Qualiopi V10 (33 indicateurs), suivi des preuves et auto-évaluation (`qualiopi.ts`). | ✅ Terminé (100%) | Express, MongoDB, Qualiopi V10 |
| **API-06** | Routes d'authentification & Administration | Endpoints de connexion (`auth.ts`) et de gestion back-office (`admin.ts`) pour offres, candidatures, messages et audits. | ✅ Terminé (100%) | Express, Auth/JWT, RBAC |
| **API-07** | Service d'envoi d'emails (`mailer.ts`) | Intégration de Nodemailer pour les notifications transactionnelles (candidatures, contacts, demandes entreprises). | ✅ Terminé (100%) | Nodemailer, SMTP, Node.js |
| **API-08** | Script de seed de la base de données | Création de `seed.ts` pour peupler MongoDB avec les 33 indicateurs Qualiopi, des offres d'exemple et un compte administrateur. | ✅ Terminé (100%) | TypeScript, Mongoose, CLI |

---

## 3. Frontend (`apps/web`)

| ID | Titre | Description | Avancement | Skills |
| :--- | :--- | :--- | :--- | :--- |
| **WEB-01** | Layout global, Navigation & Internationalisation | Mise en place de `layout.tsx`, `Navbar.tsx`, `Footer.tsx`, `Providers.tsx`, `globals.css` et support FR/EN via `next-intl`. | ✅ Terminé (100%) | Next.js (App Router), Tailwind CSS, next-intl |
| **WEB-02** | Primitives d'animation & Design System | Création de `MotionPrimitives.tsx` avec Framer Motion pour les transitions et micro-interactions. | ✅ Terminé (100%) | Framer Motion, React, TSX |
| **WEB-03** | Page d'accueil (`/`) | Présentation de Quality Assurance Pro Consulting, proposition de valeur, services QA et Qualiopi. | ✅ Terminé (100%) | Next.js, Tailwind CSS, UI/UX |
| **WEB-04** | Explorateur d'offres & Candidature (`/emplois`, `/emplois/[slug]`) | Composants `JobsExplorer.tsx` et `ApplicationForm.tsx` avec filtres, détail d'offre et upload de CV. | ✅ Terminé (100%) | React, Next.js, Multipart Form, Zod |
| **WEB-05** | Espace Entreprises (`/entreprises`) | Page dédiée aux entreprises avec le formulaire `StaffingRequestForm.tsx` pour exprimer un besoin en profils QA. | ✅ Terminé (100%) | Next.js, React, Validation |
| **WEB-06** | Module Qualiopi (`/qualiopi`) | Interface interactive `QualiopiClient.tsx` pour consulter les 33 indicateurs V10 et réaliser une auto-évaluation. | ✅ Terminé (100%) | React, TypeScript, Qualiopi V10 |
| **WEB-07** | Page Contact (`/contact`) | Formulaire de prise de contact connecté à l'API avec protection anti-bot. | ✅ Terminé (100%) | Next.js, API Integration, Turnstile |
| **WEB-08** | Interface d'administration (`/admin`) | Tableau de bord pour gérer les offres, candidatures, messages et demandes de staffing. | ✅ Terminé (100%) | Next.js, Auth, Dashboard UI |
| **WEB-09** | Pages légales & SEO | Implémentation de `/mentions-legales`, `/rgpd`, `/cookies`, `robots.ts` et `sitemap.ts`. | ✅ Terminé (100%) | Next.js SEO, RGPD, Metadata API |

---

## 4. Qualité, Tests & Déploiement

| ID | Titre | Description | Avancement | Skills |
| :--- | :--- | :--- | :--- | :--- |
| **QA-01** | Tests unitaires & d'intégration API | Écriture et exécution des tests avec Vitest et Supertest sur les schémas Zod, modèles et routes Express. | 🚧 En cours (60%) | Vitest, Supertest, TypeScript |
| **QA-02** | Tests End-to-End (E2E) Frontend | Scénarios E2E (parcours candidat, demande entreprise, auto-évaluation Qualiopi, login admin). | 📋 À faire (0%) | Playwright, E2E Testing |
| **QA-03** | Audit de sécurité & Performance | Vérification des headers HTTP, rate limiting, validation des uploads, scores Lighthouse et accessibilité (RGAA/WCAG). | ✅ Terminé (100%) | Sécurité Web, Lighthouse, Accessibilité |
| **OPS-01** | Déploiement Production & Monitoring | Configuration des variables d'environnement de production, hébergement (`web` + `api` + MongoDB Atlas) et monitoring des logs. | 📋 À faire (0%) | Docker / Cloud, MongoDB Atlas, DevOps |
