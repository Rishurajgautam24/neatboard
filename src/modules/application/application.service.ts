import { prisma } from "@/lib/db";
import type {
  ApplicationSummary,
  ApplicationStage,
  CreateApplicationRequest,
  StageCounts,
  StageHistoryEntry,
  UpdateApplicationRequest,
} from "./application.types";

export async function getApplications(userId: string): Promise<{
  applications: ApplicationSummary[];
  counts: StageCounts;
}> {
  const applications = await prisma.application.findMany({
    where: { userId },
    orderBy: { appliedDate: "desc" },
    include: {
      job: {
        include: {
          company: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
        },
      },
    },
  });

  const counts: StageCounts = {
    APPLIED: 0,
    PHONE_SCREEN: 0,
    INTERVIEW: 0,
    OFFER: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  };

  for (const app of applications) {
    counts[app.stage]++;
  }

  return {
    applications: applications.map((app) => ({
      id: app.id,
      userId: app.userId,
      jobId: app.jobId,
      resumeVersionId: app.resumeVersionId,
      manualTitle: app.manualTitle,
      manualCompany: app.manualCompany,
      manualUrl: app.manualUrl,
      stage: app.stage,
      appliedDate: app.appliedDate,
      notes: app.notes,
      followUpDate: app.followUpDate,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
      job: app.job
        ? {
            id: app.job.id,
            title: app.job.title,
            location: app.job.location,
            company: app.job.company,
          }
        : null,
      resumeVersion: null,
    })),
    counts,
  };
}

export async function createApplication(
  userId: string,
  data: CreateApplicationRequest,
): Promise<ApplicationSummary> {
  if (data.jobId) {
    const existing = await prisma.application.findFirst({
      where: { userId, jobId: data.jobId },
    });
    if (existing) {
      throw new Error("Application already exists for this job");
    }
  }

  const application = await prisma.application.create({
    data: {
      userId,
      jobId: data.jobId || null,
      resumeVersionId: data.resumeVersionId || null,
      manualTitle: data.manualTitle || null,
      manualCompany: data.manualCompany || null,
      manualUrl: data.manualUrl || null,
      appliedDate: data.appliedDate || new Date(),
      notes: data.notes || null,
      stage: "APPLIED",
    },
    include: {
      job: {
        include: {
          company: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
        },
      },
    },
  });

  await prisma.applicationStageHistory.create({
    data: {
      applicationId: application.id,
      fromStage: null,
      toStage: "APPLIED",
    },
  });

  return {
    id: application.id,
    userId: application.userId,
    jobId: application.jobId,
    resumeVersionId: application.resumeVersionId,
    manualTitle: application.manualTitle,
    manualCompany: application.manualCompany,
    manualUrl: application.manualUrl,
    stage: application.stage,
    appliedDate: application.appliedDate,
    notes: application.notes,
    followUpDate: application.followUpDate,
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
    job: application.job
      ? {
          id: application.job.id,
          title: application.job.title,
          location: application.job.location,
          company: application.job.company,
        }
      : null,
    resumeVersion: null,
  };
}

export async function updateApplication(
  userId: string,
  appId: string,
  data: UpdateApplicationRequest,
): Promise<ApplicationSummary> {
  const existing = await prisma.application.findFirst({
    where: { id: appId, userId },
  });

  if (!existing) {
    throw new Error("Application not found");
  }

  if (data.stage && data.stage !== existing.stage) {
    await prisma.applicationStageHistory.create({
      data: {
        applicationId: appId,
        fromStage: existing.stage,
        toStage: data.stage,
      },
    });
  }

  const application = await prisma.application.update({
    where: { id: appId },
    data: {
      stage: data.stage,
      notes: data.notes,
      followUpDate: data.followUpDate,
      resumeVersionId: data.resumeVersionId,
    },
    include: {
      job: {
        include: {
          company: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
        },
      },
    },
  });

  return {
    id: application.id,
    userId: application.userId,
    jobId: application.jobId,
    resumeVersionId: application.resumeVersionId,
    manualTitle: application.manualTitle,
    manualCompany: application.manualCompany,
    manualUrl: application.manualUrl,
    stage: application.stage,
    appliedDate: application.appliedDate,
    notes: application.notes,
    followUpDate: application.followUpDate,
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
    job: application.job
      ? {
          id: application.job.id,
          title: application.job.title,
          location: application.job.location,
          company: application.job.company,
        }
      : null,
    resumeVersion: null,
  };
}

export async function deleteApplication(
  userId: string,
  appId: string,
): Promise<void> {
  await prisma.application.deleteMany({
    where: { id: appId, userId },
  });
}

export async function getStageHistory(
  userId: string,
  appId: string,
): Promise<StageHistoryEntry[]> {
  const application = await prisma.application.findFirst({
    where: { id: appId, userId },
  });

  if (!application) {
    return [];
  }

  const history = await prisma.applicationStageHistory.findMany({
    where: { applicationId: appId },
    orderBy: { changedAt: "asc" },
  });

  return history.map((h) => ({
    id: h.id,
    fromStage: h.fromStage,
    toStage: h.toStage,
    changedAt: h.changedAt,
    note: h.note,
  }));
}
