import { Schema, model, type Document } from 'mongoose';
import {
  CONTACT_PROFILES,
  MESSAGE_STATUSES,
  type ContactProfile,
  type MessageStatus,
} from '@qapro/shared';

export interface IMessage extends Document {
  profile: ContactProfile;
  fullName: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  status: MessageStatus;
  rgpdConsentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    profile: { type: String, enum: CONTACT_PROFILES, required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    organization: { type: String },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: MESSAGE_STATUSES, default: 'new' },
    rgpdConsentAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true },
);

messageSchema.index({ status: 1, createdAt: -1 });

export const MessageModel = model<IMessage>('Message', messageSchema);
