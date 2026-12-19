import { Router } from 'express';
import {
  applicationCreateSchema,
  escapeRegex,
  jobFilterSchema,
} from '@qapro/shared';
import { ApplicationModel, JobModel } from '../models';
import { AppError } from '../middleware/errorHandler';
import { uploadCv, verifyPdfMagicBytes } from '../middleware/upload';
import { validateQuery } from '../middleware/validate';
import { verifyAntiSpam } from '../middleware/turnstile';
import { sendMail } from '../services/mailer';
import { env } from '../config/env';

export const jobsRouter = Router();

jobsRouter.get('/', validateQuery(jobFilterSchema), async (req, res, next) => {
  try {
    const { q, skill, duration, location, mode, tjmMin, tjmMax, page, limit } =
      req.query as unknown as ReturnType<typeof jobFilterSchema.parse>;

    const filter: Record<string, unknown> = { status: 'published' };
    if (duration) filter.duration = duration;
    if (mode) filter.mode = mode;
    if (skill) filter.skills = { $in: [new RegExp(escapeRegex(skill), 'i')] };
    if (location) filter.location = new RegExp(escapeRegex(location), 'i');
    if (tjmMin != null) filter.tjmMax = { $gte: tjmMin };
    if (tjmMax != null) filter.tjmMin = { $lte: tjmMax };
    if (q) filter.$text = { $search: q };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      JobModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      JobModel.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    next(err);
  }
});

jobsRouter.get('/:slug', async (req, res, next) => {
  try {
    const job = await JobModel.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!job) throw new AppError(404, 'Offre introuvable');
    res.json(job);
  } catch (err) {
    next(err);
  }
});

jobsRouter.post(
  '/:id/applications',
  uploadCv.single('cv'),
  verifyPdfMagicBytes,
  verifyAntiSpam,
  async (req, res, next) => {
    try {
      const job = await JobModel.findOne({ _id: req.params.id, status: 'published' }).lean();
      if (!job) throw new AppError(404, 'Offre introuvable ou clôturée');
      if (!req.file) throw new AppError(400, 'Le CV au format PDF est obligatoire');

      const parsed = applicationCreateSchema.parse({
        ...req.body,
        rgpdConsent: req.body.rgpdConsent === true || req.body.rgpdConsent === 'true',
      });

      const application = await ApplicationModel.create({
        jobId: job._id,
        fullName: parsed.fullName,
        email: parsed.email,
        phone: parsed.phone,
        linkedinUrl: parsed.linkedinUrl,
        tjmExpected: parsed.tjmExpected,
        availability: parsed.availability,
        message: parsed.message,
        cvPath: req.file.path,
        cvOriginalName: req.file.originalname,
        cvSize: req.file.size,
      });

      await sendMail({
        to: env.MAIL_ADMIN_TO,
        subject: `[Candidature] ${job.title} – ${parsed.fullName}`,
        text: `Nouvelle candidature pour ${job.title}\nNom: ${parsed.fullName}\nEmail: ${parsed.email}`,
      }).catch(() => undefined);

      res.status(201).json({ id: application._id, status: application.status });
    } catch (err) {
      next(err);
    }
  },
);
