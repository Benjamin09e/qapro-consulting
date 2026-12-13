import { Schema, model, type Document, type Types } from 'mongoose';
import { APPLICATION_STATUSES, type ApplicationStatus } from '@qapro/shared';

export interface IApplication extends Document {
  jobId: Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  tjmExpected?: number;
  availability?: string;
  message?: string;
  cvPath: string;
  cvOriginalName: string;
  cvSize: number;
  status: ApplicationStatus;
  rgpdConsentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String },
    linkedinUrl: { type: String },
    tjmExpected: { type: Number },
    availability: { type: String },
    message: { type: String },
    cvPath: { type: String, required: true },
    cvOriginalName: { type: String, required: true },
    cvSize: { type: Number, required: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'new' },
    rgpdConsentAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true },
);

applicationSchema.index({ status: 1, createdAt: -1 });

export const ApplicationModel = model<IApplication>('Application', applicationSchema);
