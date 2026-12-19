import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';
import { purgeExpiredRgpdData } from './services/retention';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

async function runScheduledPurge(): Promise<void> {
  try {
    const summary = await purgeExpiredRgpdData();
    const total = Object.values(summary).reduce((acc, n) => acc + n, 0);
    if (total > 0) {
      logger.info({ summary }, 'RGPD retention purge completed');
    }
  } catch (err) {
    logger.error({ err }, 'RGPD retention purge failed');
  }
}

async function main(): Promise<void> {
  await connectDb();
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'QA Pro API listening');
  });

  void runScheduledPurge();
  const timer = setInterval(() => {
    void runScheduledPurge();
  }, ONE_DAY_MS);
  timer.unref();
}

main().catch((err) => {
  logger.error({ err }, 'Failed to start API');
  process.exit(1);
});
