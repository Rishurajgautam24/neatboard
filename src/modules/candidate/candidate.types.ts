export type NotificationFrequency = "INSTANT" | "DAILY" | "WEEKLY";

export interface CandidateProfileSummary {
  id: string;
  userId: string;
  targetCompanies: string[];
  targetRoles: string[];
  skills: string[];
  yearsExperience: number;
  location: string | null;
  resumeUrl: string | null;
  notifyMatches: boolean;
  notifyFrequency: NotificationFrequency;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCandidateProfileRequest {
  targetCompanies?: string[];
  targetRoles?: string[];
  skills?: string[];
  yearsExperience?: number;
  location?: string;
  resumeUrl?: string;
  notifyMatches?: boolean;
  notifyFrequency?: NotificationFrequency;
}

export interface UpdateCandidateProfileRequest {
  targetCompanies?: string[];
  targetRoles?: string[];
  skills?: string[];
  yearsExperience?: number;
  location?: string;
  resumeUrl?: string;
  notifyMatches?: boolean;
  notifyFrequency?: NotificationFrequency;
}

export interface MatchScoreResult {
  referrerId: string;
  candidateId: string;
  matchScore: number;
  skillMatch: number;
  experienceMatch: number;
  companyInterest: number;
  details: {
    matchingSkills: string[];
    experienceInRange: boolean;
    targetsCompany: boolean;
  };
}
