import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  CONTACT_PROFILES,
  JOB_DURATIONS,
  JOB_MODES,
  JOB_STATUSES,
  LEAD_STATUSES,
  MESSAGE_STATUSES,
  QA_ROLES,
  SITE_AUDIT_STATUSES,
} from './constants';

const httpUrlSchema = z
  .string()
  .url('URL invalide (ex: https://...)')
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === 'http:' || protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Seules les URL http:// ou https:// sont acceptées');

const optionalTjmSchema = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.coerce.number().int().min(150).max(3000).optional(),
);

/** Shared anti-spam & RGPD consent fields for public forms. */
export const antiSpamSchema = z.object({
  website: z.string().max(0, 'Spam detected').optional().default(''), // honeypot
  turnstileToken: z.string().optional(),
});

export const rgpdConsentSchema = z.object({
  rgpdConsent: z.literal(true, {
    errorMap: () => ({ message: 'Vous devez accepter la politique de confidentialité (RGPD).' }),
  }),
});

/** Jobs */
const jobBaseSchema = z.object({
  title: z.string().min(3, 'Titre requis (min 3 caractères)').max(140),
  slug: z.string().min(3).max(160).optional(),
  description: z.string().min(20, 'Description requise (min 20 caractères)'),
  skills: z.array(z.string().min(1)).min(1, 'Au moins une compétence requise'),
  duration: z.enum(JOB_DURATIONS),
  location: z.string().min(2, 'Localisation requise').max(100),
  mode: z.enum(JOB_MODES),
  tjmMin: z.coerce.number().int().min(150).max(3000),
  tjmMax: z.coerce.number().int().min(150).max(3000),
  startDate: z.string().optional(),
  status: z.enum(JOB_STATUSES).default('published'),
});

export const jobCreateSchema = jobBaseSchema.refine((data) => data.tjmMax >= data.tjmMin, {
  message: 'Le TJM maximum doit être supérieur ou égal au TJM minimum',
  path: ['tjmMax'],
});

export const jobUpdateSchema = jobBaseSchema
  .partial()
  .refine(
    (data) => data.tjmMin == null || data.tjmMax == null || data.tjmMax >= data.tjmMin,
    {
      message: 'Le TJM maximum doit être supérieur ou égal au TJM minimum',
      path: ['tjmMax'],
    },
  );

export const jobFilterSchema = z.object({
  q: z.string().optional(),
  skill: z.string().optional(),
  duration: z.enum(JOB_DURATIONS).optional(),
  location: z.string().optional(),
  mode: z.enum(JOB_MODES).optional(),
  tjmMin: z.coerce.number().int().optional(),
  tjmMax: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

/** Job Applications */
export const applicationCreateSchema = z
  .object({
    fullName: z.string().min(2, 'Nom complet requis').max(120),
    email: z.string().email('Adresse e-mail invalide'),
    phone: z.string().max(30).optional(),
    linkedinUrl: httpUrlSchema.optional().or(z.literal('')),
    tjmExpected: optionalTjmSchema,
    availability: z.string().max(100).optional(),
    message: z.string().max(2000).optional(),
  })
  .merge(antiSpamSchema)
  .merge(rgpdConsentSchema);

export const applicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});

/** Spontaneous Profiles */
export const profileCreateSchema = z
  .object({
    fullName: z.string().min(2, 'Nom complet requis').max(120),
    email: z.string().email('Adresse e-mail invalide'),
    phone: z.string().max(30).optional(),
    role: z.enum(QA_ROLES),
    skills: z.array(z.string().min(1)).min(1, 'Sélectionnez au moins une compétence'),
    tjmExpected: optionalTjmSchema,
    location: z.string().min(2, 'Localisation requise').max(100),
    mode: z.enum(JOB_MODES),
    availability: z.string().max(100).optional(),
    linkedinUrl: httpUrlSchema.optional().or(z.literal('')),
    summary: z.string().max(2000).optional(),
  })
  .merge(antiSpamSchema)
  .merge(rgpdConsentSchema);

/** Staffing Requests (Entreprises) */
export const staffingRequestCreateSchema = z
  .object({
    companyName: z.string().min(2, 'Nom de l’entreprise requis').max(140),
    contactName: z.string().min(2, 'Nom du contact requis').max(120),
    email: z.string().email('Adresse e-mail professionnelle invalide'),
    phone: z.string().max(30).optional(),
    roleNeeded: z.enum(QA_ROLES),
    skills: z.array(z.string().min(1)).min(1, 'Sélectionnez au moins une compétence'),
    duration: z.enum(JOB_DURATIONS),
    startDate: z.string().min(2, 'Date de début souhaitée requise'),
    mode: z.enum(JOB_MODES),
    location: z.string().max(100).optional(),
    context: z.string().min(15, 'Décrivez brièvement votre contexte (min 15 caractères)').max(3000),
  })
  .merge(antiSpamSchema)
  .merge(rgpdConsentSchema);

export const leadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
});

/** Qualiopi Site Audits (Relevé gratuit 48h) */
export const siteAuditCreateSchema = z
  .object({
    organizationName: z.string().min(2, 'Nom de l’organisme / CFA requis').max(160),
    websiteUrl: httpUrlSchema,
    email: z.string().email('Adresse e-mail invalide'),
    phone: z.string().max(30).optional(),
    notes: z.string().max(1500).optional(),
  })
  .merge(antiSpamSchema)
  .merge(rgpdConsentSchema);

export const siteAuditUpdateSchema = z.object({
  status: z.enum(SITE_AUDIT_STATUSES).optional(),
  reportSummary: z.string().max(5000).optional(),
  sendReport: z.boolean().optional(),
});

/** Qualiopi Self-Assessment */
export const selfAssessmentCreateSchema = z
  .object({
    organizationName: z.string().max(160).optional(),
    email: z.string().email('Adresse e-mail invalide').optional().or(z.literal('')),
    rgpdConsent: z.boolean().optional(),
    answers: z.record(z.string(), z.enum(['yes', 'partial', 'no', 'na'])),
  })
  .merge(antiSpamSchema)
  .refine((data) => !data.email || data.rgpdConsent === true, {
    message: 'Le consentement RGPD est requis si vous renseignez votre e-mail.',
    path: ['rgpdConsent'],
  });

/** Contact */
export const contactCreateSchema = z
  .object({
    profile: z.enum(CONTACT_PROFILES),
    fullName: z.string().min(2, 'Nom complet requis').max(120),
    email: z.string().email('Adresse e-mail invalide'),
    organization: z.string().max(140).optional(),
    subject: z.string().min(3, 'Objet requis').max(160),
    message: z.string().min(10, 'Message requis (min 10 caractères)').max(4000),
  })
  .merge(antiSpamSchema)
  .merge(rgpdConsentSchema);

export const messageStatusSchema = z.object({
  status: z.enum(MESSAGE_STATUSES),
});

/** Admin Auth */
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const qualiopiIndicatorUpdateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).optional(),
  v10Changes: z.string().optional(),
  expectedProofs: z.array(z.string()).optional(),
  nonConformityRisks: z.string().optional(),
});
