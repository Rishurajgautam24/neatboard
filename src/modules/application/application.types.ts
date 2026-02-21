export type ApplicationStage =
  | "APPLIED"
  | "PHONE_SCREEN"
  | "INTERVIEW"
  | "OFFER"
  | "REJECTED"
  | "WITHDRAWN";

export interface ApplicationSummary {
  id: string;
  userId: string;
  jobId: string | null;
  resumeVersionId: string | null;
  manualTitle: string | null;
  manualCompany: string | null;
  manualUrl: string | null;
  stage: ApplicationStage;
  appliedDate: Date;
  notes: string | null;
  followUpDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  job?: {
    id: string;
    title: string;
    location: string | null;
    company: {
      id: string;
      name: string;
      slug: string;
      logoUrl: string | null;
    };
  } | null;
  resumeVersion?: {
    id: string;
    label: string;
    jobTitle: string | null;
    resume: {
      id: string;
      title: string;
    };
  } | null;
}

export interface StageCounts {
  APPLIED: number;
  PHONE_SCREEN: number;
  INTERVIEW: number;
  OFFER: number;
  REJECTED: number;
  WITHDRAWN: number;
}

export interface StageHistoryEntry {
  id: string;
  fromStage: ApplicationStage | null;
  toStage: ApplicationStage;
  changedAt: Date;
  note: string | null;
}

export interface CreateApplicationRequest {
  jobId?: string;
  resumeVersionId?: string;
  manualTitle?: string;
  manualCompany?: string;
  manualUrl?: string;
  appliedDate?: Date;
  notes?: string;
}

export interface UpdateApplicationRequest {
  stage?: ApplicationStage;
  notes?: string;
  followUpDate?: Date | null;
  resumeVersionId?: string | null;
}
