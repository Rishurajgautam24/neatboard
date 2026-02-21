export type LocationType = "REMOTE" | "HYBRID" | "ONSITE";
export type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "FREELANCE";
export type ExperienceLevel = "ENTRY" | "MID" | "SENIOR" | "LEAD" | "EXECUTIVE";

export interface RawJob {
  externalId: string;
  title: string;
  location: string | null;
  locationType: LocationType | null;
  employmentType: EmploymentType | null;
  experienceLevel: ExperienceLevel | null;
  department: string | null;
  description: string | null;
  requirements: string | null;
  applicationUrl: string;
  postedDate: Date | null;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  atsType: string;
  atsIdentifier: string | null;
}

export interface ScrapeResult {
  jobs: RawJob[];
  externalIds: string[];
  errors: string[];
}

export interface AtsAdapter {
  fetchJobs(atsIdentifier: string): Promise<ScrapeResult>;
}
