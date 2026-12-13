import { Schema, model, type Document } from 'mongoose';
import {
  JOB_DURATIONS,
  JOB_MODES,
  LEAD_STATUSES,
  QA_ROLES,
  type JobDuration,
  type JobMode,
  type LeadStatus,
  type QaRole,
} from '@qapro/shared';

export interface IStaffingRequest extends Document {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  roleNeeded: QaRole;
  skills: string[];
  duration: JobDuration;
  startDate: string;
  mode: JobMode;
  location?: string;
  context: string;
  status: LeadStatus;
  rgpdConsentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const staffingRequestSchema = new Schema<IStaffingRequest>(
  {
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String },
    roleNeeded: { type: String, enum: QA_ROLES, required: true },
    skills: { type: [String], required: true, default: [] },
    duration: { type: String, enum: JOB_DURATIONS, required: true },
    startDate: { type: String, required: true },
    mode: { type: String, enum: JOB_MODES, required: true },
    location: { type: String },
    context: { type: String, required: true },
    status: { type: String, enum: LEAD_STATUSES, default: 'new' },
    rgpdConsentAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true },
);

staffingRequestSchema.index({ status: 1, createdAt: -1 });

export const StaffingRequestModel = model<IStaffingRequest>('StaffingRequest', staffingRequestSchema);
