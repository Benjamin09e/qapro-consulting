# Quality Assurance Pro Consulting (`qapro`)

Monorepo pnpm + Turborepo pour la plateforme **Quality Assurance Pro Consulting** :
- `apps/web` : Next.js (App Router, TSX, Tailwind CSS, Framer Motion, next-intl FR/EN)
- `apps/api` : Express + TypeScript + Mongoose + Zod + Multer + Nodemailer + Pino
- `packages/shared` : Constantes, schémas Zod, 33 indicateurs Qualiopi V10, utilitaires
- `packages/ui` : Composants React partagés
- `packages/config` : ESLint, TypeScript, Prettier

## Démarrage rapide

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# Configurer MONGODB_URI dans apps/api/.env (ex: MongoDB Atlas ou local)
pnpm seed
pnpm dev
```

## Scripts

- `pnpm lint` : ESLint sur tout le monorepo
- `pnpm typecheck` : Vérification TypeScript
- `pnpm test` : Tests unitaires & API (Vitest + Supertest)
- `pnpm build` : Build complet via Turborepo
