import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import { jobsRouter } from './routes/jobs';
import { publicRouter } from './routes/public';
import { qualiopiRouter } from './routes/qualiopi';
import { authRouter } from './routes/auth';
import { adminRouter } from './routes/admin';

export function createApp(): Express {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (env.NODE_ENV !== 'test') {
    app.use(pinoHttp({ logger }));
    app.use(
      rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 200,
        standardHeaders: true,
        legacyHeaders: false,
      }),
    );
  }

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'qapro-api', timestamp: new Date().toISOString() });
  });

  app.use('/jobs', jobsRouter);
  app.use('/qualiopi', qualiopiRouter);
  app.use('/auth', authRouter);
  app.use('/admin', adminRouter);
  app.use('/', publicRouter);

  app.use(errorHandler);
  return app;
}
