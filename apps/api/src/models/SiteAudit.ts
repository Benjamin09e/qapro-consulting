import { Schema, model, type Document } from 'mongoose';
import { SITE_AUDIT_STATUSES, type SiteAuditStatus } from '@qapro/shared';

export interface ISiteAudit extends Document {
  organizationName: string;
  websiteUrl: string;
  email: string;
  phone?: string;
  notes?: string;
  status: SiteAuditStatus;
  dueAt: Date;
  deliveredAt?: Date;
  reportSummary?: string;
  rgpdConsentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const siteAuditSchema = new Schema<ISiteAudit>(
  {
    organizationName: { type: String, required: true, trim: true },
    websiteUrl: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String },
    notes: { type: String },
    status: { type: String, enum: SITE_AUDIT_STATUSES, default: 'pending' },
    dueAt: { type: Date, required: true },
    deliveredAt: { type: Date },
    reportSummary: { type: String },
    rgpdConsentAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true },
);

siteAuditSchema.index({ status: 1, dueAt: 1 });
siteAuditSchema.index({ status: 1, createdAt: -1 });

export const SiteAuditModel = model<ISiteAudit>('SiteAudit', siteAuditSchema);
