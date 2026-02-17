"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createVersion,
  updateVersion,
  deleteVersion,
  duplicateVersion,
} from "@/modules/version/version.service";
import {
  createVersionSchema,
  updateVersionSchema,
  duplicateVersionSchema,
} from "@/modules/version/version.schema";
import { requireAuth } from "@/actions/auth.actions";
import type { ActionResult } from "@/types/api";
import type { ResumeContent } from "@/types/resume";

export async function createVersionAction(formData: FormData): Promise<ActionResult<{ id: string; label: string }>> {
  const user = await requireAuth();
  
  const data = {
    resumeId: formData.get("resumeId") as string,
    jobTitle: formData.get("jobTitle") as string,
    companyName: formData.get("companyName") as string,
    jobDescription: formData.get("jobDescription") as string | undefined,
  };
  
  const parsed = createVersionSchema.safeParse(data);
  
  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid input",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const version = await createVersion(
      parsed.data.resumeId,
      user.id,
      parsed.data.jobTitle,
      parsed.data.companyName,
      parsed.data.jobDescription
    );
    
    revalidatePath("/dashboard");
    
    return {
      success: true,
      data: {
        id: version.id,
        label: version.label,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create version",
    };
  }
}

export async function updateVersionContentAction(
  versionId: string,
  content: ResumeContent
): Promise<ActionResult<void>> {
  const user = await requireAuth();
  
  try {
    await updateVersion(versionId, user.id, { content });
    
    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update version",
    };
  }
}

export async function updateVersionTemplateAction(
  versionId: string,
  templateId: string
): Promise<ActionResult<void>> {
  const user = await requireAuth();
  
  try {
    await updateVersion(versionId, user.id, { templateId });
    
    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update template",
    };
  }
}

export async function deleteVersionAction(versionId: string): Promise<ActionResult<void>> {
  const user = await requireAuth();
  
  try {
    await deleteVersion(versionId, user.id);
    
    revalidatePath("/dashboard");
    
    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete version",
    };
  }
}

export async function duplicateVersionAction(
  versionId: string,
  label?: string
): Promise<ActionResult<{ id: string; label: string }>> {
  const user = await requireAuth();
  
  try {
    const version = await duplicateVersion(versionId, user.id, label);
    
    revalidatePath("/dashboard");
    
    return {
      success: true,
      data: {
        id: version.id,
        label: version.label,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to duplicate version",
    };
  }
}
