import { Schema, model, type Document } from 'mongoose';
import type { CriterionScore, SelfAssessmentAnswer } from '@qapro/shared';

export interface ISelfAssessment extends Document {
  organizationName?: string;
  email?: string;
  answers: Record<string, SelfAssessmentAnswer>;
  overallScore: number;
  byCriterion: CriterionScore[];
  createdAt: Date;
  updatedAt: Date;
}

const selfAssessmentSchema = new Schema<ISelfAssessment>(
  {
    organizationName: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    answers: { type: Schema.Types.Mixed, required: true },
    overallScore: { type: Number, required: true },
    byCriterion: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

selfAssessmentSchema.index({ createdAt: -1 });

export const SelfAssessmentModel = model<ISelfAssessment>('SelfAssessment', selfAssessmentSchema);
