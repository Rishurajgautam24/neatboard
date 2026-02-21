import { z } from "zod";

export const allowedDomainSchema = z.object({
  domain: z.string().min(1).max(255),
  label: z.string().max(255).optional(),
  isActive: z.boolean().default(true),
});

export const addDomainSchema = allowedDomainSchema.pick({
  domain: true,
  label: true,
});
