import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import {
  applicationStatusSchema,
  jobCreateSchema,
  jobUpdateSchema,
  leadStatusSchema,
  messageStatusSchema,
  qualiopiIndicatorUpdateSchema,
  siteAuditUpdateSchema,
  slugify,
  toCsv,
} from '@qapro/shared';
import {
  ApplicationModel,
  JobModel,
  MessageModel,
  ProfileModel,
  QualiopiIndicatorModel,
  SiteAuditModel,
  StaffingRequestModel,
} from '../models';
import { requireAdmin } from '../middleware/auth';
import { uploadDir } from '../middleware/upload';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/errorHandler';
import { sendMail } from '../services/mailer';
import { purgeExpiredRgpdData } from '../services/retention';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get('/dashboard', async (_req, res, next) => {
  try {
    const now = new Date();
    const soon = new Date(now.getTime() + 12 * 60 * 60 * 1000);

    const [
      jobsPublished,
      applicationsNew,
      staffingNew,
      messagesNew,
      auditsPending,
      auditsUrgent,
      recentAudits,
    ] = await Promise.all([
      JobModel.countDocuments({ status: 'published' }),
      ApplicationModel.countDocuments({ status: 'new' }),
      StaffingRequestModel.countDocuments({ status: 'new' }),
      MessageModel.countDocuments({ status: 'new' }),
      SiteAuditModel.countDocuments({ status: { $in: ['pending', 'in_progress'] } }),
      SiteAuditModel.find({
        status: { $in: ['pending', 'in_progress'] },
        dueAt: { $lte: soon },
      })
        .sort({ dueAt: 1 })
        .lean(),
      SiteAuditModel.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    res.json({
      kpis: { jobsPublished, applicationsNew, staffingNew, messagesNew, auditsPending },
      auditsUrgent,
      recentAudits,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/jobs', async (_req, res, next) => {
  try {
    const items = await JobModel.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/jobs', validateBody(jobCreateSchema), async (req, res, next) => {
  try {
    const baseSlug = req.body.slug ? slugify(req.body.slug) : slugify(req.body.title);
    const existing = await JobModel.findOne({ slug: baseSlug }).lean();
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
    const job = await JobModel.create({ ...req.body, slug });
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/jobs/:id', validateBody(jobUpdateSchema), async (req, res, next) => {
  try {
    const existing = await JobModel.findById(req.params.id).lean();
    if (!existing) throw new AppError(404, 'Offre introuvable');

    const nextTjmMin = req.body.tjmMin ?? existing.tjmMin;
    const nextTjmMax = req.body.tjmMax ?? existing.tjmMax;
    if (nextTjmMax < nextTjmMin) {
      throw new AppError(400, 'Le TJM maximum doit être supérieur ou égal au TJM minimum');
    }

    const job = await JobModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(job);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/jobs/:id', async (req, res, next) => {
  try {
    const job = await JobModel.findByIdAndDelete(req.params.id);
    if (!job) throw new AppError(404, 'Offre introuvable');
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/applications', async (_req, res, next) => {
  try {
    const items = await ApplicationModel.find()
      .populate('jobId', 'title slug')
      .sort({ createdAt: -1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch(
  '/applications/:id/status',
  validateBody(applicationStatusSchema),
  async (req, res, next) => {
    try {
      const appDoc = await ApplicationModel.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true },
      );
      if (!appDoc) throw new AppError(404, 'Candidature introuvable');
      res.json(appDoc);
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get('/applications/:id/cv', async (req, res, next) => {
  try {
    const appDoc = await ApplicationModel.findById(req.params.id).lean();
    if (!appDoc || !appDoc.cvPath) throw new AppError(404, 'CV introuvable');

    const resolvedPath = path.resolve(appDoc.cvPath);
    if (!resolvedPath.startsWith(`${uploadDir}${path.sep}`)) {
      throw new AppError(403, 'Chemin de fichier non autorisé');
    }

    await fs.access(resolvedPath).catch(() => {
      throw new AppError(404, 'Fichier CV introuvable sur le serveur');
    });

    const safeFileName = (appDoc.cvOriginalName || 'cv.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.sendFile(resolvedPath);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/applications/:id', async (req, res, next) => {
  try {
    const appDoc = await ApplicationModel.findByIdAndDelete(req.params.id);
    if (!appDoc) throw new AppError(404, 'Candidature introuvable');
    if (appDoc.cvPath) {
      const resolvedPath = path.resolve(appDoc.cvPath);
      if (resolvedPath.startsWith(`${uploadDir}${path.sep}`)) {
        await fs.unlink(resolvedPath).catch(() => undefined);
      }
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/staffing-requests', async (_req, res, next) => {
  try {
    const items = await StaffingRequestModel.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch(
  '/staffing-requests/:id/status',
  validateBody(leadStatusSchema),
  async (req, res, next) => {
    try {
      const doc = await StaffingRequestModel.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true },
      );
      if (!doc) throw new AppError(404, 'Demande introuvable');
      res.json(doc);
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get('/site-audits', async (_req, res, next) => {
  try {
    const items = await SiteAuditModel.find().sort({ dueAt: 1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch(
  '/site-audits/:id',
  validateBody(siteAuditUpdateSchema),
  async (req, res, next) => {
    try {
      const update: Record<string, unknown> = {};
      if (req.body.status) update.status = req.body.status;
      if (req.body.reportSummary !== undefined) update.reportSummary = req.body.reportSummary;
      if (req.body.status === 'delivered') update.deliveredAt = new Date();

      const audit = await SiteAuditModel.findByIdAndUpdate(req.params.id, update, { new: true });
      if (!audit) throw new AppError(404, 'Relevé introuvable');

      if (req.body.sendReport && audit.reportSummary) {
        await sendMail({
          to: audit.email,
          subject: `Votre relevé Qualiopi V10 – ${audit.organizationName}`,
          text: `${audit.reportSummary}\n\nNous ne promettons jamais la certification : seul le certificateur décide.`,
        }).catch(() => undefined);
      }

      res.json(audit);
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get('/messages', async (_req, res, next) => {
  try {
    const items = await MessageModel.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch(
  '/messages/:id/status',
  validateBody(messageStatusSchema),
  async (req, res, next) => {
    try {
      const msg = await MessageModel.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true },
      );
      if (!msg) throw new AppError(404, 'Message introuvable');
      res.json(msg);
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.patch(
  '/qualiopi/indicators/:number',
  validateBody(qualiopiIndicatorUpdateSchema),
  async (req, res, next) => {
    try {
      const num = Number(req.params.number);
      const indicator = await QualiopiIndicatorModel.findOneAndUpdate(
        { number: num },
        req.body,
        { new: true },
      );
      if (!indicator) throw new AppError(404, 'Indicateur introuvable');
      res.json(indicator);
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get('/profiles', async (_req, res, next) => {
  try {
    const items = await ProfileModel.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/profiles/:id/cv', async (req, res, next) => {
  try {
    const profile = await ProfileModel.findById(req.params.id).lean();
    if (!profile || !profile.cvPath) throw new AppError(404, 'CV introuvable');

    const resolvedPath = path.resolve(profile.cvPath);
    if (!resolvedPath.startsWith(`${uploadDir}${path.sep}`)) {
      throw new AppError(403, 'Chemin de fichier non autorisé');
    }

    await fs.access(resolvedPath).catch(() => {
      throw new AppError(404, 'Fichier CV introuvable sur le serveur');
    });

    const safeFileName = (profile.cvOriginalName || 'cv.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.sendFile(resolvedPath);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/profiles/:id', async (req, res, next) => {
  try {
    const profile = await ProfileModel.findByIdAndDelete(req.params.id);
    if (!profile) throw new AppError(404, 'Profil introuvable');
    if (profile.cvPath) {
      const resolvedPath = path.resolve(profile.cvPath);
      if (resolvedPath.startsWith(`${uploadDir}${path.sep}`)) {
        await fs.unlink(resolvedPath).catch(() => undefined);
      }
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/rgpd/purge', async (_req, res, next) => {
  try {
    const summary = await purgeExpiredRgpdData();
    res.json({ purged: summary });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/export/:resource', async (req, res, next) => {
  try {
    const resource = req.params.resource;
    let csv = '';

    if (resource === 'applications') {
      const rows = await ApplicationModel.find().sort({ createdAt: -1 }).lean();
      csv = toCsv(
        ['ID', 'Nom', 'Email', 'TJM', 'Statut', 'CV', 'Date'],
        rows.map((r) => [r._id, r.fullName, r.email, r.tjmExpected ?? '', r.status, r.cvOriginalName, r.createdAt.toISOString()]),
      );
    } else if (resource === 'staffing-requests') {
      const rows = await StaffingRequestModel.find().sort({ createdAt: -1 }).lean();
      csv = toCsv(
        ['ID', 'Entreprise', 'Contact', 'Email', 'Profil', 'Durée', 'Statut', 'Date'],
        rows.map((r) => [r._id, r.companyName, r.contactName, r.email, r.roleNeeded, r.duration, r.status, r.createdAt.toISOString()]),
      );
    } else if (resource === 'site-audits') {
      const rows = await SiteAuditModel.find().sort({ createdAt: -1 }).lean();
      csv = toCsv(
        ['ID', 'Organisme', 'URL', 'Email', 'Statut', 'Échéance', 'Date'],
        rows.map((r) => [r._id, r.organizationName, r.websiteUrl, r.email, r.status, r.dueAt.toISOString(), r.createdAt.toISOString()]),
      );
    } else if (resource === 'profiles') {
      const rows = await ProfileModel.find().sort({ createdAt: -1 }).lean();
      csv = toCsv(
        ['ID', 'Nom', 'Email', 'Rôle', 'Lieu', 'TJM', 'Date'],
        rows.map((r) => [r._id, r.fullName, r.email, r.role, r.location, r.tjmExpected ?? '', r.createdAt.toISOString()]),
      );
    } else {
      throw new AppError(400, 'Ressource exportable inconnue');
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${resource}.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});
