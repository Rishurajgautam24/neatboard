"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createResume, updateResume, deleteResume } from "@/modules/resume/resume.service";
import { createResumeSchema, updateResumeSchema } from "@/modules/resume/resume.schema";
import { requireAuth } from "@/actions/auth.actions";
import type { ActionResult } from "@/types/api";

export async function createResumeAction(formData: FormData): Promise<ActionResult<{ id: string; title: string; masterVersionId: string }>> {
  const user = await requireAuth();
  
  const title = formData.get("title") as string;
  const parsed = createResumeSchema.safeParse({ title });
  
  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid input",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const resume = await createResume(user.id, parsed.data.title);
    const masterVersion = resume.versions.find((v) => v.isMaster);
    
    revalidatePath("/dashboard");
    
    return {
      success: true,
      data: {
        id: resume.id,
        title: resume.title,
        masterVersionId: masterVersion?.id || resume.versions[0].id,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create resume",
    };
  }
}

export async function updateResumeAction(resumeId: string, formData: FormData): Promise<ActionResult<{ id: string; title: string }>> {
  const user = await requireAuth();
  
  const title = formData.get("title") as string;
  const parsed = updateResumeSchema.safeParse({ title });
  
  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid input",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const resume = await updateResume(resumeId, user.id, parsed.data.title);
    
    revalidatePath("/dashboard");
    
    return {
      success: true,
      data: {
        id: resume.id,
        title: resume.title,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update resume",
    };
  }
}

export async function deleteResumeAction(resumeId: string): Promise<ActionResult<void>> {
  const user = await requireAuth();
  
  try {
    await deleteResume(resumeId, user.id);
    
    revalidatePath("/dashboard");
    
    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete resume",
    };
  }
}
