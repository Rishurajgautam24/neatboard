import { z } from "zod";

export const atsTypes = [
  "GREENHOUSE",
  "LEVER",
  "WORKDAY",
  "TALEO",
  "ASHBY",
  "CUSTOM",
] as const;
export const companyTiers = ["TIER1", "STANDARD", "STARTUP"] as const;

export const createCompanySchema = z.object({
  name: z.string().min(1).max(255),
  slug: z
    .string()
    .min(1)
    .max(255)
    .regex(/^[a-z0-9-]+$/),
  careerPageUrl: z.string().url().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  industry: z.string().max(255).optional().nullable(),
  tier: z.enum(companyTiers).default("STANDARD"),
  atsType: z.enum(atsTypes),
  atsIdentifier: z.string().max(255).optional().nullable(),
});
