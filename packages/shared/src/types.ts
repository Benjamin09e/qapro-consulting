import type { z } from 'zod';
import type {
  applicationCreateSchema,
  contactCreateSchema,
  jobCreateSchema,
  jobFilterSchema,
  profileCreateSchema,
  selfAssessmentCreateSchema,
  siteAuditCreateSchema,
  staffingRequestCreateSchema,
} from './schemas';
import type {
  ApplicationStatus,
  JobStatus,
  LeadStatus,
  MessageStatus,
  SiteAuditStatus,
} from './constants';
import type { CriterionScore } from './qualiopi';

export type JobCreateInput = z.infer<typeof jobCreateSchema>;
export type JobFilterInput = z.infer<typeof jobFilterSchema>;
export type ApplicationCreateInput = z.infer<typeof applicationCreateSchema>;
export type ProfileCreateInput = z.infer<typeof profileCreateSchema>;
export type StaffingRequestCreateInput = z.infer<typeof staffingRequestCreateSchema>;
export type SiteAuditCreateInput = z.infer<typeof siteAuditCreateSchema>;
export type SelfAssessmentCreateInput = z.infer<typeof selfAssessmentCreateSchema>;
export type ContactCreateInput = z.infer<typeof contactCreateSchema>;

export interface JobDTO {
  _id: string;
  title: string;
  slug: string;
  description: string;
  skills: string[];
  duration: JobCreateInput['duration'];
  location: string;
  mode: JobCreateInput['mode'];
  tjmMin: number;
  tjmMax: number;
  startDate?: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApplicationDTO {
  _id: string;
  jobId: string;
  jobTitle?: string;
  fullName: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  tjmExpected?: number;
  availability?: string;
  message?: string;
  cvOriginalName: string;
  cvSize: number;
  status: ApplicationStatus;
  createdAt: string;
}

export interface SiteAuditDTO {
  _id: string;
  organizationName: string;
  websiteUrl: string;
  email: string;
  phone?: string;
  notes?: string;
  status: SiteAuditStatus;
  dueAt: string;
  deliveredAt?: string;
  reportSummary?: string;
  createdAt: string;
}

export interface StaffingRequestDTO {
  _id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  roleNeeded: string;
  skills: string[];
  duration: string;
  startDate: string;
  mode: string;
  location?: string;
  context: string;
  status: LeadStatus;
  createdAt: string;
}

export interface ContactMessageDTO {
  _id: string;
  profile: string;
  fullName: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface SelfAssessmentDTO {
  _id: string;
  organizationName?: string;
  email?: string;
  overallScore: number;
  byCriterion: CriterionScore[];
  createdAt: string;
}

export interface ProfileDTO {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  skills: string[];
  tjmExpected?: number;
  location: string;
  mode: string;
  availability?: string;
  linkedinUrl?: string;
  summary?: string;
  cvOriginalName?: string;
  createdAt: string;
}
