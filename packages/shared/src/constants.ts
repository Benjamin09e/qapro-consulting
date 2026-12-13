/** Domain constants shared by the web app and the API. */

export const JOB_MODES = ['onsite', 'hybrid', 'remote'] as const;
export type JobMode = (typeof JOB_MODES)[number];
export const JOB_MODE_LABELS: Record<JobMode, string> = {
  onsite: 'Sur site',
  hybrid: 'Hybride',
  remote: 'Télétravail complet',
};

export const JOB_STATUSES = ['draft', 'published', 'closed'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const JOB_DURATIONS = ['lt3m', '3to6m', '6to12m', 'gt12m'] as const;
export type JobDuration = (typeof JOB_DURATIONS)[number];
export const JOB_DURATION_LABELS: Record<JobDuration, string> = {
  lt3m: 'Moins de 3 mois',
  '3to6m': '3 à 6 mois',
  '6to12m': '6 à 12 mois',
  gt12m: 'Plus de 12 mois',
};

export const LEAD_STATUSES = ['new', 'in_progress', 'won', 'lost', 'archived'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const APPLICATION_STATUSES = ['new', 'reviewed', 'interview', 'accepted', 'rejected'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const SITE_AUDIT_STATUSES = ['pending', 'in_progress', 'delivered', 'cancelled'] as const;
export type SiteAuditStatus = (typeof SITE_AUDIT_STATUSES)[number];

export const MESSAGE_STATUSES = ['new', 'read', 'answered', 'archived'] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export const CONTACT_PROFILES = ['company', 'consultant', 'organization'] as const;
export type ContactProfile = (typeof CONTACT_PROFILES)[number];
export const CONTACT_PROFILE_LABELS: Record<ContactProfile, string> = {
  company: 'Entreprise (projet IT)',
  consultant: 'Consultant QA / test',
  organization: 'Organisme de formation / CFA',
};

export const QA_ROLES = [
  'functional_tester',
  'automation_engineer',
  'test_lead',
  'qa_manager',
  'performance_engineer',
  'security_tester',
] as const;
export type QaRole = (typeof QA_ROLES)[number];
export const QA_ROLE_LABELS: Record<QaRole, string> = {
  functional_tester: 'Testeur fonctionnel',
  automation_engineer: 'Automaticien de tests',
  test_lead: 'Test lead',
  qa_manager: 'QA manager',
  performance_engineer: 'Expert performance',
  security_tester: 'Testeur sécurité',
};

export const SKILLS = [
  'ISTQB',
  'Selenium',
  'Cypress',
  'Playwright',
  'Appium',
  'Robot Framework',
  'Cucumber / BDD',
  'Postman',
  'REST Assured',
  'JMeter',
  'Gatling',
  'k6',
  'OWASP ZAP',
  'Burp Suite',
  'Jira / Xray',
  'Squash TM',
  'HP ALM',
  'CI/CD',
  'Java',
  'TypeScript',
  'Python',
  'SQL',
  'Agile / Scrum',
  'SAFe',
] as const;

/** Upload constraints for CVs. */
export const CV_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const CV_ALLOWED_MIME = ['application/pdf'] as const;

/** RGPD retention periods (in months). */
export const RETENTION_MONTHS = {
  cv: 24,
  leads: 36,
  messages: 12,
} as const;

export const SITE_AUDIT_SLA_HOURS = 48;

export const QUALIOPI_DISCLAIMER =
  'Nous ne promettons jamais la certification : seul le certificateur décide.';

/** Regulatory context for Qualiopi V10 (as provided by the business owner; to be checked against Légifrance before going live). */
export const QUALIOPI_V10 = {
  indicatorCount: 33,
  decree: 'Décret n° 2026-728 du 1er août 2026',
  order: 'Arrêté du 6 juin 2019 modifié le 28 octobre 2026',
  mandatoryAuditDate: '2027-01-01T00:00:00+01:00',
} as const;

export const COMPANY = {
  name: 'Quality Assurance Pro Consulting',
  shortName: 'QA Pro Consulting',
  email: 'contact@qapro-consulting.fr',
  url: 'https://www.qapro-consulting.fr',
} as const;
