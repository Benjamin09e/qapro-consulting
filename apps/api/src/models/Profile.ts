import { Schema, model, type Document } from 'mongoose';
import { JOB_MODES, QA_ROLES, type JobMode, type QaRole } from '@qapro/shared';

export interface IProfile extends Document {
  fullName: string;
  email: string;
  phone?: string;
  role: QaRole;
  skills: string[];
  tjmExpected?: number;
  location: string;
  mode: JobMode;
  availability?: string;
  linkedinUrl?: string;
  summary?: string;
  cvPath?: string;
  cvOriginalName?: string;
  rgpdConsentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const profileSchema = new Schema<IProfile>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String },
    role: { type: String, enum: QA_ROLES, required: true },
    skills: { type: [String], required: true, default: [] },
    tjmExpected: { type: Number },
    location: { type: String, required: true },
    mode: { type: String, enum: JOB_MODES, required: true },
    availability: { type: String },
    linkedinUrl: { type: String },
    summary: { type: String },
    cvPath: { type: String },
    cvOriginalName: { type: String },
    rgpdConsentAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true },
);

profileSchema.index({ createdAt: -1 });

export const ProfileModel = model<IProfile>('Profile', profileSchema);
