import { Schema, model, type Document } from 'mongoose';

export interface IQualiopiIndicator extends Document {
  number: number;
  criterion: number;
  title: string;
  description: string;
  v10Changes: string;
  expectedProofs: string[];
  nonConformityRisks: string;
  cfaSpecific: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const qualiopiIndicatorSchema = new Schema<IQualiopiIndicator>(
  {
    number: { type: Number, required: true, unique: true },
    criterion: { type: Number, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    v10Changes: { type: String, required: true },
    expectedProofs: { type: [String], default: [] },
    nonConformityRisks: { type: String, default: '' },
    cfaSpecific: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const QualiopiIndicatorModel = model<IQualiopiIndicator>(
  'QualiopiIndicator',
  qualiopiIndicatorSchema,
);
