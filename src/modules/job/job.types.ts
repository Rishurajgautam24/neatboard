export type LocationType = "REMOTE" | "HYBRID" | "ONSITE";
export type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "FREELANCE";
export type ExperienceLevel = "ENTRY" | "MID" | "SENIOR" | "LEAD" | "EXECUTIVE";

export interface JobCard {
  id: string;
  title: string;
  location: string | null;
  locationType: LocationType | null;
  employmentType: EmploymentType | null;
  experienceLevel: ExperienceLevel | null;
  postedDate: Date | null;
  company: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  isSaved?: boolean;
  isTracked?: boolean;
}

export interface JobDetail extends JobCard {
  department: string | null;
  description: string | null;
  requirements: string | null;
  applicationUrl: string;
  scrapedAt: Date;
  company: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    industry: string | null;
    careerPageUrl: string | null;
  };
}

export interface JobFilters {
  q?: string;
  location?: string;
  locationType?: LocationType;
  employmentType?: EmploymentType;
  experienceLevel?: ExperienceLevel;
  companyId?: string;
  postedAfter?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedJobs {
  jobs: JobCard[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NormalizedJob {
  externalId: string;
  title: string;
  location?: string;
  locationType?: LocationType;
  employmentType?: EmploymentType;
  experienceLevel?: ExperienceLevel;
  department?: string;
  description?: string;
  requirements?: string;
  applicationUrl: string;
  postedDate?: Date;
}
