export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface ReferrerProfileSummary {
  id: string;
  userId: string;
  companyId: string;
  company: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  jobTitle: string;
  department: string | null;
  linkedinUrl: string | null;
  verificationStatus: VerificationStatus;
  verificationNote: string | null;
  isActive: boolean;
  targetSkills: string[];
  minExperience: number;
  maxExperience: number;
  monthlyLimit: number;
  referralsThisMonth: number;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReferrerProfileRequest {
  companyId: string;
  jobTitle: string;
  department?: string;
  linkedinUrl?: string;
  targetSkills: string[];
  minExperience?: number;
  maxExperience?: number;
  monthlyLimit?: number;
  notes?: string;
}

export interface UpdateReferrerProfileRequest {
  jobTitle?: string;
  department?: string;
  linkedinUrl?: string;
  targetSkills?: string[];
  minExperience?: number;
  maxExperience?: number;
  monthlyLimit?: number;
  notes?: string;
}

export interface ReferrerAdminView extends ReferrerProfileSummary {
  user: {
    id: string;
    email: string;
    name: string | null;
  };
}

export interface VerifyReferrerRequest {
  status: "VERIFIED" | "REJECTED";
  note?: string;
}

export interface ReferrerStats {
  totalReferrers: number;
  pendingReferrers: number;
  verifiedReferrers: number;
  rejectedReferrers: number;
  activeReferrers: number;
}

export interface ReferrerPublicView {
  id: string;
  company: {
    id: string;
    name: string;
    logoUrl: string | null;
  };
  jobTitle: string;
  department: string | null;
  targetSkills: string[];
  minExperience: number;
  maxExperience: number;
  monthlyLimit: number;
  referralsThisMonth: number;
  availableSlots: number;
  notes: string | null;
}

export interface ReferrerDirectoryFilters {
  companyId?: string;
  skill?: string;
  minExperience?: number;
  maxExperience?: number;
}

export interface ReferrerDetail extends ReferrerPublicView {
  linkedinUrl: string | null;
}
