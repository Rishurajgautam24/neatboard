import { z } from "zod";

export const createVersionSchema = z.object({
  resumeId: z.string(),
  jobTitle: z.string().min(1, "Job title is required"),
  companyName: z.string().min(1, "Company name is required"),
  jobDescription: z.string().optional(),
});

export const updateVersionSchema = z.object({
  content: z.any().optional(),
  templateId: z.string().optional(),
  label: z.string().optional(),
  jobTitle: z.string().optional(),
  companyName: z.string().optional(),
});

export const duplicateVersionSchema = z.object({
  label: z.string().optional(),
});

export type CreateVersionInput = z.infer<typeof createVersionSchema>;
export type UpdateVersionInput = z.infer<typeof updateVersionSchema>;
export type DuplicateVersionInput = z.infer<typeof duplicateVersionSchema>;
