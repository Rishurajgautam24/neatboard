import { z } from "zod";

export const locationTypes = ["REMOTE", "HYBRID", "ONSITE"] as const;
export const employmentTypes = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
] as const;
export const experienceLevels = [
  "ENTRY",
  "MID",
  "SENIOR",
  "LEAD",
  "EXECUTIVE",
] as const;

export const jobFiltersSchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  locationType: z.enum(locationTypes).optional(),
  employmentType: z.enum(employmentTypes).optional(),
  experienceLevel: z.enum(experienceLevels).optional(),
  companyId: z.string().optional(),
  postedAfter: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const createJobSchema = z.object({
  companyId: z.string(),
  externalId: z.string(),
  title: z.string().min(1),
  location: z.string().optional(),
  locationType: z.enum(locationTypes).optional(),
  employmentType: z.enum(employmentTypes).optional(),
  experienceLevel: z.enum(experienceLevels).optional(),
  department: z.string().optional(),
  description: z.string().optional(),
  requirements: z.string().optional(),
  applicationUrl: z.string().url(),
  postedDate: z.coerce.date().optional().nullable(),
});
