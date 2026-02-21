import { z } from "zod";

export const applicationStages = [
  "APPLIED",
  "PHONE_SCREEN",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
] as const;

export const createApplicationSchema = z.object({
  jobId: z.string().optional(),
  resumeVersionId: z.string().optional(),
  manualTitle: z.string().min(1).max(255).optional(),
  manualCompany: z.string().min(1).max(255).optional(),
  manualUrl: z.string().url().optional(),
  appliedDate: z.coerce.date().optional(),
  notes: z.string().optional(),
});

export const updateApplicationSchema = z.object({
  stage: z.enum(applicationStages).optional(),
  notes: z.string().optional(),
  followUpDate: z.coerce.date().nullable().optional(),
  resumeVersionId: z.string().nullable().optional(),
});
