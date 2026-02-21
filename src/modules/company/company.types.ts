export interface Company {
  id: string;
  name: string;
  slug: string;
  careerPageUrl: string | null;
  logoUrl: string | null;
  industry: string | null;
  tier: "TIER1" | "STANDARD" | "STARTUP";
  atsType: "GREENHOUSE" | "LEVER" | "WORKDAY" | "TALEO" | "ASHBY" | "CUSTOM";
  atsIdentifier: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanySummary {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  industry: string | null;
  jobCount?: number;
}
