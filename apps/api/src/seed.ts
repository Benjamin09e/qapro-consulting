import bcrypt from 'bcryptjs';
import { QUALIOPI_INDICATORS_SEED } from '@qapro/shared';
import { connectDb, disconnectDb } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';
import { JobModel, QualiopiIndicatorModel, UserModel } from './models';

async function seed(): Promise<void> {
  await connectDb();

  const existingAdmin = await UserModel.findOne({ email: env.ADMIN_SEED_EMAIL.toLowerCase() });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 12);
    await UserModel.create({
      email: env.ADMIN_SEED_EMAIL.toLowerCase(),
      passwordHash,
      name: 'Administrateur QA Pro',
      role: 'admin',
    });
    logger.info({ email: env.ADMIN_SEED_EMAIL }, 'Seeded admin user');
  }

  for (const ind of QUALIOPI_INDICATORS_SEED) {
    await QualiopiIndicatorModel.updateOne(
      { number: ind.number },
      { $setOnInsert: { ...ind, cfaSpecific: Boolean(ind.cfaSpecific) } },
      { upsert: true },
    );
  }
  logger.info('Seeded 33 Qualiopi V10 indicators');

  const sampleJobs = [
    {
      title: 'Automaticien Playwright / TypeScript (H/F)',
      slug: 'automaticien-playwright-typescript',
      description:
        'Rejoignez une squad produit fintech pour industrialiser la pyramide de tests E2E avec Playwright, intégrer les suites dans GitLab CI et réduire le temps de non-régression.',
      skills: ['Playwright', 'TypeScript', 'CI/CD', 'Jira / Xray'],
      duration: '6to12m' as const,
      location: 'Paris / La Défense',
      mode: 'hybrid' as const,
      tjmMin: 550,
      tjmMax: 680,
      startDate: 'Dès que possible',
      status: 'published' as const,
    },
    {
      title: 'Test Lead Fonctionnel & API – Secteur Assurance',
      slug: 'test-lead-fonctionnel-api-assurance',
      description:
        'Pilotage de la stratégie de recette d’un SI cœur métier, coordination de 4 testeurs, mise en place de tests API Postman / REST Assured et reporting auprès de la DSI.',
      skills: ['ISTQB', 'Postman', 'REST Assured', 'Squash TM', 'Agile / Scrum'],
      duration: 'gt12m' as const,
      location: 'Lyon',
      mode: 'hybrid' as const,
      tjmMin: 600,
      tjmMax: 720,
      startDate: 'Janvier 2027',
      status: 'published' as const,
    },
    {
      title: 'Ingénieur Performance k6 / JMeter (Full Remote)',
      slug: 'ingenieur-performance-k6-jmeter-remote',
      description:
        'Campagnes de tests de charge et de résilience avant bascule cloud sur une plateforme e-commerce à fort trafic.',
      skills: ['k6', 'JMeter', 'CI/CD'],
      duration: '3to6m' as const,
      location: 'Full Remote (France)',
      mode: 'remote' as const,
      tjmMin: 580,
      tjmMax: 700,
      startDate: 'Immédiat',
      status: 'published' as const,
    },
  ];

  for (const job of sampleJobs) {
    await JobModel.updateOne({ slug: job.slug }, { $setOnInsert: job }, { upsert: true });
  }
  logger.info('Seeded sample jobs');

  await disconnectDb();
}

seed().catch((err) => {
  logger.error({ err }, 'Seed failed');
  process.exit(1);
});
