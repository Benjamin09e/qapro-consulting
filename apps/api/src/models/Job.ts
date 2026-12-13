import { Schema, model, type Document } from 'mongoose';
import { JOB_DURATIONS, JOB_MODES, JOB_STATUSES, type JobDuration, type JobMode, type JobStatus } from '@qapro/shared';

export interface IJob extends Document {
  title: string;
  slug: string;
  description: string;
  skills: string[];
  duration: JobDuration;
  location: string;
  mode: JobMode;
  tjmMin: number;
  tjmMax: number;
  startDate?: string;
  status: JobStatus;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    skills: { type: [String], required: true, default: [] },
    duration: { type: String, enum: JOB_DURATIONS, required: true },
    location: { type: String, required: true, trim: true },
    mode: { type: String, enum: JOB_MODES, required: true },
    tjmMin: { type: Number, required: true },
    tjmMax: { type: Number, required: true },
    startDate: { type: String },
    status: { type: String, enum: JOB_STATUSES, default: 'published' },
  },
  { timestamps: true },
);

jobSchema.index({ title: 'text', description: 'text', skills: 'text', location: 'text' });
jobSchema.index({ status: 1, createdAt: -1 });

export const JobModel = model<IJob>('Job', jobSchema);
