import { prisma } from "@/lib/db";
import { generateId } from "@/lib/id";
import type { ResumeContent } from "@/types/resume";

export interface ResumeWithVersions {
  id: string;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  versions: {
    id: string;
    label: string;
    isMaster: boolean;
    createdAt: Date;
    updatedAt: Date;
  }[];
}

export interface ResumeListItem {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  versionCount: number;
  masterVersion: {
    id: string;
    label: string;
  };
}

const emptyContent: ResumeContent = {
  personal: {
    name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    links: [],
  },
  sections: [
    {
      id: generateId(),
      type: "experience",
      title: "Experience",
      visible: true,
      items: [],
    },
    {
      id: generateId(),
      type: "education",
      title: "Education",
      visible: true,
      items: [],
    },
    {
      id: generateId(),
      type: "skills",
      title: "Skills",
      visible: true,
      items: [],
    },
  ],
  style: {
    font: "times",
    sizePreset: "standard",
    fontFamily: "inter",
    fontSize: 11,
    primaryColor: "#1a1a1a",
    lineSpacing: 1.15,
    sectionSpacing: 16,
    margins: { top: 48, bottom: 48, left: 48, right: 48 },
  },
};

export async function createResume(
  userId: string,
  title: string,
): Promise<ResumeWithVersions> {
  const resume = await prisma.resume.create({
    data: {
      userId,
      title,
      versions: {
        create: {
          label: "Master",
          isMaster: true,
          content: emptyContent as any,
          templateId: "ats-single",
        },
      },
    },
    include: {
      versions: {
        select: {
          id: true,
          label: true,
          isMaster: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  return resume;
}

export async function getResumes(userId: string): Promise<ResumeListItem[]> {
  const resumes = await prisma.resume.findMany({
    where: { userId },
    include: {
      versions: {
        select: {
          id: true,
          label: true,
          isMaster: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return resumes.map((resume) => ({
    id: resume.id,
    title: resume.title,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
    versionCount: resume.versions.length,
    masterVersion:
      resume.versions.find((v) => v.isMaster) || resume.versions[0],
  }));
}

export async function getResumeById(
  resumeId: string,
  userId: string,
): Promise<ResumeWithVersions | null> {
  const resume = await prisma.resume.findFirst({
    where: {
      id: resumeId,
      userId,
    },
    include: {
      versions: {
        select: {
          id: true,
          label: true,
          isMaster: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return resume;
}

export async function updateResume(
  resumeId: string,
  userId: string,
  title: string,
): Promise<ResumeWithVersions> {
  const resume = await prisma.resume.update({
    where: {
      id: resumeId,
      userId,
    },
    data: {
      title,
    },
    include: {
      versions: {
        select: {
          id: true,
          label: true,
          isMaster: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  return resume;
}

export async function deleteResume(
  resumeId: string,
  userId: string,
): Promise<void> {
  await prisma.resume.delete({
    where: {
      id: resumeId,
      userId,
    },
  });
}

export function getEmptyContent(): ResumeContent {
  return {
    ...emptyContent,
    sections: emptyContent.sections.map((section) => ({
      ...section,
      id: generateId(),
      items: [],
    })),
  };
}
