import fs from 'node:fs/promises';
import path from 'node:path';
import { RETENTION_MONTHS } from '@qapro/shared';
import {
  ApplicationModel,
  MessageModel,
  ProfileModel,
  SiteAuditModel,
  StaffingRequestModel,
} from '../models';
import { uploadDir } from '../middleware/upload';

function monthsAgo(months: number, now: Date): Date {
  const date = new Date(now);
  date.setMonth(date.getMonth() - months);
  return date;
}

async function safeUnlinkCv(cvPath?: string): Promise<void> {
  if (!cvPath) return;
  const resolved = path.resolve(cvPath);
  if (resolved.startsWith(`${uploadDir}${path.sep}`)) {
    await fs.unlink(resolved).catch(() => undefined);
  }
}

export interface PurgeSummary {
  applications: number;
  profiles: number;
  staffingRequests: number;
  siteAudits: number;
  messages: number;
}

export async function purgeExpiredRgpdData(now: Date = new Date()): Promise<PurgeSummary> {
  const cvCutoff = monthsAgo(RETENTION_MONTHS.cv, now);
  const leadsCutoff = monthsAgo(RETENTION_MONTHS.leads, now);
  const messagesCutoff = monthsAgo(RETENTION_MONTHS.messages, now);

  const [expiredApps, expiredProfiles] = await Promise.all([
    ApplicationModel.find({ createdAt: { $lt: cvCutoff } }).select('_id cvPath').lean(),
    ProfileModel.find({ createdAt: { $lt: cvCutoff } }).select('_id cvPath').lean(),
  ]);

  await Promise.all([
    ...expiredApps.map((a) => safeUnlinkCv(a.cvPath)),
    ...expiredProfiles.map((p) => safeUnlinkCv(p.cvPath)),
  ]);

  const [appsRes, profilesRes, staffingRes, auditsRes, messagesRes] = await Promise.all([
    expiredApps.length > 0
      ? ApplicationModel.deleteMany({ _id: { $in: expiredApps.map((a) => a._id) } })
      : { deletedCount: 0 },
    expiredProfiles.length > 0
      ? ProfileModel.deleteMany({ _id: { $in: expiredProfiles.map((p) => p._id) } })
      : { deletedCount: 0 },
    StaffingRequestModel.deleteMany({ createdAt: { $lt: leadsCutoff } }),
    SiteAuditModel.deleteMany({ createdAt: { $lt: leadsCutoff } }),
    MessageModel.deleteMany({ createdAt: { $lt: messagesCutoff } }),
  ]);

  return {
    applications: appsRes.deletedCount ?? 0,
    profiles: profilesRes.deletedCount ?? 0,
    staffingRequests: staffingRes.deletedCount ?? 0,
    siteAudits: auditsRes.deletedCount ?? 0,
    messages: messagesRes.deletedCount ?? 0,
  };
}
