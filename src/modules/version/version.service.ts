import { prisma } from "@/lib/db";
import { generateId } from "@/lib/id";
import type { ResumeContent } from "@/types/resume";

export interface ResumeVersionWithContent {
  id: string;
  resumeId: string;
  label: string;
  jobTitle: string | null;
  companyName: string | null;
  jobDescription: string | null;
  content: ResumeContent;
  templateId: string;
  isMaster: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function regenerateIds(content: ResumeContent): ResumeContent {
  return {
    ...content,
    personal: {
      ...content.personal,
      links: content.personal.links.map(link => ({
        ...link,
        id: generateId(),
      })),
    },
    sections: content.sections.map(section => ({
      ...section,
      id: generateId(),
      items: section.items.map(item => ({
        ...item,
        id: generateId(),
      })),
    })),
  };
}

export async function getVersionById(versionId: string, userId: string): Promise<ResumeVersionWithContent | null> {
  const version = await prisma.resumeVersion.findFirst({
    where: {
      id: versionId,
      resume: {
        userId,
      },
    },
    include: {
      resume: true,
    },
  });

  if (!version) return null;

  return {
    ...version,
    content: version.content as unknown as ResumeContent,
  };
}

export async function createVersion(
  resumeId: string,
  userId: string,
  jobTitle: string,
  companyName: string,
  jobDescription?: string
): Promise<ResumeVersionWithContent> {
  // Get the master version to clone from
  const masterVersion = await prisma.resumeVersion.findFirst({
    where: {
      resumeId,
      isMaster: true,
      resume: {
        userId,
      },
    },
  });

  if (!masterVersion) {
    throw new Error("Master version not found");
  }

  const masterContent = masterVersion.content as unknown as ResumeContent;
  const clonedContent = regenerateIds(masterContent);
  const label = `${companyName} — ${jobTitle}`;

  const version = await prisma.resumeVersion.create({
    data: {
      resumeId,
      label,
      jobTitle,
      companyName,
      jobDescription: jobDescription || null,
      content: clonedContent as any,
      templateId: masterVersion.templateId,
      isMaster: false,
    },
  });

  return {
    ...version,
    content: clonedContent,
  };
}

export async function updateVersion(
  versionId: string,
  userId: string,
  data: Partial<ResumeVersionWithContent>
): Promise<ResumeVersionWithContent> {
  const version = await prisma.resumeVersion.update({
    where: {
      id: versionId,
      resume: {
        userId,
      },
    },
    data: {
      ...(data.label && { label: data.label }),
      ...(data.jobTitle !== undefined && { jobTitle: data.jobTitle }),
      ...(data.companyName !== undefined && { companyName: data.companyName }),
      ...(data.jobDescription !== undefined && { jobDescription: data.jobDescription }),
      ...(data.templateId && { templateId: data.templateId }),
      ...(data.content && { content: data.content as any }),
    },
  });

  return {
    ...version,
    content: version.content as unknown as ResumeContent,
  };
}

export async function duplicateVersion(
  versionId: string,
  userId: string,
  customLabel?: string
): Promise<ResumeVersionWithContent> {
  const sourceVersion = await prisma.resumeVersion.findFirst({
    where: {
      id: versionId,
      resume: {
        userId,
      },
    },
  });

  if (!sourceVersion) {
    throw new Error("Version not found");
  }

  const sourceContent = sourceVersion.content as unknown as ResumeContent;
  const clonedContent = regenerateIds(sourceContent);
  const label = customLabel || `Copy of ${sourceVersion.label}`;

  const version = await prisma.resumeVersion.create({
    data: {
      resumeId: sourceVersion.resumeId,
      label,
      jobTitle: sourceVersion.jobTitle,
      companyName: sourceVersion.companyName,
      jobDescription: sourceVersion.jobDescription,
      content: clonedContent as any,
      templateId: sourceVersion.templateId,
      isMaster: false,
    },
  });

  return {
    ...version,
    content: clonedContent,
  };
}

export async function deleteVersion(versionId: string, userId: string): Promise<void> {
  // Check if it's the master version
  const version = await prisma.resumeVersion.findFirst({
    where: {
      id: versionId,
      resume: {
        userId,
      },
    },
  });

  if (!version) {
    throw new Error("Version not found");
  }

  if (version.isMaster) {
    throw new Error("Cannot delete master version");
  }

  await prisma.resumeVersion.delete({
    where: {
      id: versionId,
    },
  });
}

export async function getVersionsByResumeId(resumeId: string, userId: string): Promise<ResumeVersionWithContent[]> {
  const versions = await prisma.resumeVersion.findMany({
    where: {
      resumeId,
      resume: {
        userId,
      },
    },
    orderBy: [
      { isMaster: "desc" },
      { createdAt: "desc" },
    ],
  });

  return versions.map(version => ({
    ...version,
    content: version.content as unknown as ResumeContent,
  }));
}
