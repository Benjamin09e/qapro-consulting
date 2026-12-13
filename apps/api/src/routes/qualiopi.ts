import { Router } from 'express';
import {
  QUALIOPI_INDICATORS_SEED,
  computeSelfAssessmentScore,
  computeSiteAuditDueDate,
  selfAssessmentCreateSchema,
  siteAuditCreateSchema,
} from '@qapro/shared';
import { QualiopiIndicatorModel, SelfAssessmentModel, SiteAuditModel } from '../models';
import { verifyAntiSpam } from '../middleware/turnstile';
import { validateBody } from '../middleware/validate';
import { sendMail } from '../services/mailer';
import { env } from '../config/env';

export const qualiopiRouter = Router();

qualiopiRouter.get('/indicators', async (_req, res, next) => {
  try {
    const dbIndicators = await QualiopiIndicatorModel.find().sort({ number: 1 }).lean();
    if (dbIndicators.length > 0) {
      res.json(dbIndicators);
      return;
    }
    res.json(QUALIOPI_INDICATORS_SEED);
  } catch (err) {
    next(err);
  }
});

qualiopiRouter.post(
  '/audits-site',
  verifyAntiSpam,
  validateBody(siteAuditCreateSchema),
  async (req, res, next) => {
    try {
      const dueAt = computeSiteAuditDueDate();
      const audit = await SiteAuditModel.create({
        ...req.body,
        dueAt,
      });

      await sendMail({
        to: env.MAIL_ADMIN_TO,
        subject: `[Relevé Qualiopi 48h] ${audit.organizationName}`,
        text: `Organisme: ${audit.organizationName}\nSite: ${audit.websiteUrl}\nEmail: ${audit.email}\nÉchéance: ${dueAt.toISOString()}`,
      }).catch(() => undefined);

      res.status(201).json({
        id: audit._id,
        status: audit.status,
        dueAt: audit.dueAt,
      });
    } catch (err) {
      next(err);
    }
  },
);

qualiopiRouter.post(
  '/self-assessment',
  verifyAntiSpam,
  validateBody(selfAssessmentCreateSchema),
  async (req, res, next) => {
    try {
      const { overallScore, byCriterion } = computeSelfAssessmentScore(req.body.answers);
      const saved = await SelfAssessmentModel.create({
        organizationName: req.body.organizationName,
        email: req.body.email || undefined,
        answers: req.body.answers,
        overallScore,
        byCriterion,
      });

      res.status(201).json({
        id: saved._id,
        overallScore,
        byCriterion,
      });
    } catch (err) {
      next(err);
    }
  },
);
