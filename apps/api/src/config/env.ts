import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: z.string().default('mongodb://localhost:27017/qapro'),
  JWT_SECRET: z.string().min(16).default('dev-jwt-secret-change-in-production-123456'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  UPLOAD_DIR: z.string().default('./uploads'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  MAIL_FROM: z.string().default('QA Pro Consulting <contact@qapro-consulting.fr>'),
  MAIL_ADMIN_TO: z.string().default('contact@qapro-consulting.fr'),
  TURNSTILE_SECRET_KEY: z.string().optional().default(''),
  ADMIN_SEED_EMAIL: z.string().email().default('admin@qapro-consulting.fr'),
  ADMIN_SEED_PASSWORD: z.string().min(8).default('ChangeMe123!'),
});

const DEFAULT_JWT_SECRETS = new Set([
  'dev-jwt-secret-change-in-production-123456',
  'change-me-in-production-min-32-chars',
]);

export const env = envSchema.parse(process.env);

if (
  env.NODE_ENV === 'production' &&
  (DEFAULT_JWT_SECRETS.has(env.JWT_SECRET) || env.JWT_SECRET.length < 32)
) {
  throw new Error(
    'JWT_SECRET invalide pour la production : définissez un secret aléatoire d’au moins 32 caractères.',
  );
}
