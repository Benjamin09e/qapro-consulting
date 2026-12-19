import { Router } from 'express';
import {
  contactCreateSchema,
  profileCreateSchema,
  staffingRequestCreateSchema,
} from '@qapro/shared';
import { MessageModel, ProfileModel, StaffingRequestModel } from '../models';
import { uploadCv, verifyPdfMagicBytes } from '../middleware/upload';
import { verifyAntiSpam } from '../middleware/turnstile';
import { validateBody } from '../middleware/validate';
import { sendMail } from '../services/mailer';
import { env } from '../config/env';

export const publicRouter = Router();

publicRouter.post(
  '/profiles',
  uploadCv.single('cv'),
  verifyPdfMagicBytes,
  verifyAntiSpam,
  async (req, res, next) => {
  try {
    const rawSkills = req.body.skills;
    const skills = Array.isArray(rawSkills)
      ? rawSkills
      : typeof rawSkills === 'string'
        ? rawSkills.split(',').map((s: string) => s.trim()).filter(Boolean)
        : [];

    const parsed = profileCreateSchema.parse({
      ...req.body,
      skills,
      rgpdConsent: req.body.rgpdConsent === true || req.body.rgpdConsent === 'true',
    });

    const profile = await ProfileModel.create({
      ...parsed,
      cvPath: req.file?.path,
      cvOriginalName: req.file?.originalname,
    });

    await sendMail({
      to: env.MAIL_ADMIN_TO,
      subject: `[Profil spontané] ${parsed.fullName} – ${parsed.role}`,
      text: `Nouveau profil spontané: ${parsed.fullName} (${parsed.email})`,
    }).catch(() => undefined);

    res.status(201).json({ id: profile._id });
  } catch (err) {
    next(err);
  }
});

publicRouter.post(
  '/staffing-requests',
  verifyAntiSpam,
  validateBody(staffingRequestCreateSchema),
  async (req, res, next) => {
    try {
      const lead = await StaffingRequestModel.create(req.body);
      await sendMail({
        to: env.MAIL_ADMIN_TO,
        subject: `[Demande de renfort] ${lead.companyName} – ${lead.roleNeeded}`,
        text: `Entreprise: ${lead.companyName}\nContact: ${lead.contactName} (${lead.email})\nContexte: ${lead.context}`,
      }).catch(() => undefined);

      res.status(201).json({ id: lead._id, status: lead.status });
    } catch (err) {
      next(err);
    }
  },
);

publicRouter.post(
  '/contact',
  verifyAntiSpam,
  validateBody(contactCreateSchema),
  async (req, res, next) => {
    try {
      const msg = await MessageModel.create(req.body);
      await sendMail({
        to: env.MAIL_ADMIN_TO,
        subject: `[Contact ${msg.profile}] ${msg.subject}`,
        text: `De: ${msg.fullName} (${msg.email})\n\n${msg.message}`,
      }).catch(() => undefined);

      res.status(201).json({ id: msg._id, status: msg.status });
    } catch (err) {
      next(err);
    }
  },
);
