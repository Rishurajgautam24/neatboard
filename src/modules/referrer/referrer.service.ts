import { prisma } from "@/lib/db";
import type {
  ReferrerProfileSummary,
  CreateReferrerProfileRequest,
  UpdateReferrerProfileRequest,
  ReferrerAdminView,
  VerifyReferrerRequest,
  ReferrerStats,
  ReferrerPublicView,
  ReferrerDirectoryFilters,
  ReferrerDetail,
} from "./referrer.types";

export async function getReferrerProfile(
  userId: string,
): Promise<ReferrerProfileSummary | null> {
  const profile = await prisma.referrerProfile.findUnique({
    where: { userId },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
    },
  });

  if (!profile) return null;

  return {
    id: profile.id,
    userId: profile.userId,
    companyId: profile.companyId,
    company: profile.company,
    jobTitle: profile.jobTitle,
    department: profile.department,
    linkedinUrl: profile.linkedinUrl,
    verificationStatus: profile.verificationStatus,
    verificationNote: profile.verificationNote,
    isActive: profile.isActive,
    targetSkills: profile.targetSkills,
    minExperience: profile.minExperience,
    maxExperience: profile.maxExperience,
    monthlyLimit: profile.monthlyLimit,
    referralsThisMonth: profile.referralsThisMonth,
    notes: profile.notes,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function createReferrerProfile(
  userId: string,
  data: CreateReferrerProfileRequest,
): Promise<ReferrerProfileSummary> {
  const existing = await prisma.referrerProfile.findUnique({
    where: { userId },
  });

  if (existing) {
    throw new Error("Referrer profile already exists");
  }

  const profile = await prisma.referrerProfile.create({
    data: {
      userId,
      companyId: data.companyId,
      jobTitle: data.jobTitle,
      department: data.department || null,
      linkedinUrl: data.linkedinUrl || null,
      targetSkills: data.targetSkills || [],
      minExperience: data.minExperience ?? 0,
      maxExperience: data.maxExperience ?? 50,
      monthlyLimit: data.monthlyLimit ?? 5,
      notes: data.notes || null,
      verificationStatus: "PENDING",
      isActive: false,
    },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
    },
  });

  return {
    id: profile.id,
    userId: profile.userId,
    companyId: profile.companyId,
    company: profile.company,
    jobTitle: profile.jobTitle,
    department: profile.department,
    linkedinUrl: profile.linkedinUrl,
    verificationStatus: profile.verificationStatus,
    verificationNote: profile.verificationNote,
    isActive: profile.isActive,
    targetSkills: profile.targetSkills,
    minExperience: profile.minExperience,
    maxExperience: profile.maxExperience,
    monthlyLimit: profile.monthlyLimit,
    referralsThisMonth: profile.referralsThisMonth,
    notes: profile.notes,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function updateReferrerProfile(
  userId: string,
  data: UpdateReferrerProfileRequest,
): Promise<ReferrerProfileSummary> {
  const existing = await prisma.referrerProfile.findUnique({
    where: { userId },
  });

  if (!existing) {
    throw new Error("Referrer profile not found");
  }

  const profile = await prisma.referrerProfile.update({
    where: { userId },
    data: {
      jobTitle: data.jobTitle,
      department: data.department,
      linkedinUrl: data.linkedinUrl,
      targetSkills: data.targetSkills,
      minExperience: data.minExperience,
      maxExperience: data.maxExperience,
      monthlyLimit: data.monthlyLimit,
      notes: data.notes,
    },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
    },
  });

  return {
    id: profile.id,
    userId: profile.userId,
    companyId: profile.companyId,
    company: profile.company,
    jobTitle: profile.jobTitle,
    department: profile.department,
    linkedinUrl: profile.linkedinUrl,
    verificationStatus: profile.verificationStatus,
    verificationNote: profile.verificationNote,
    isActive: profile.isActive,
    targetSkills: profile.targetSkills,
    minExperience: profile.minExperience,
    maxExperience: profile.maxExperience,
    monthlyLimit: profile.monthlyLimit,
    referralsThisMonth: profile.referralsThisMonth,
    notes: profile.notes,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function updateReferrerAvailability(
  userId: string,
  isActive: boolean,
): Promise<ReferrerProfileSummary> {
  const existing = await prisma.referrerProfile.findUnique({
    where: { userId },
  });

  if (!existing) {
    throw new Error("Referrer profile not found");
  }

  if (existing.verificationStatus !== "VERIFIED") {
    throw new Error("Only verified referrers can activate their profile");
  }

  const profile = await prisma.referrerProfile.update({
    where: { userId },
    data: { isActive },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
    },
  });

  return {
    id: profile.id,
    userId: profile.userId,
    companyId: profile.companyId,
    company: profile.company,
    jobTitle: profile.jobTitle,
    department: profile.department,
    linkedinUrl: profile.linkedinUrl,
    verificationStatus: profile.verificationStatus,
    verificationNote: profile.verificationNote,
    isActive: profile.isActive,
    targetSkills: profile.targetSkills,
    minExperience: profile.minExperience,
    maxExperience: profile.maxExperience,
    monthlyLimit: profile.monthlyLimit,
    referralsThisMonth: profile.referralsThisMonth,
    notes: profile.notes,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function getPendingReferrers(): Promise<ReferrerAdminView[]> {
  const profiles = await prisma.referrerProfile.findMany({
    where: { verificationStatus: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
      user: {
        select: { id: true, email: true, name: true },
      },
    },
  });

  return profiles.map((p) => ({
    id: p.id,
    userId: p.userId,
    companyId: p.companyId,
    company: p.company,
    jobTitle: p.jobTitle,
    department: p.department,
    linkedinUrl: p.linkedinUrl,
    verificationStatus: p.verificationStatus,
    verificationNote: p.verificationNote,
    isActive: p.isActive,
    targetSkills: p.targetSkills,
    minExperience: p.minExperience,
    maxExperience: p.maxExperience,
    monthlyLimit: p.monthlyLimit,
    referralsThisMonth: p.referralsThisMonth,
    notes: p.notes,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    user: p.user,
  }));
}

export async function getAllReferrers(): Promise<ReferrerAdminView[]> {
  const profiles = await prisma.referrerProfile.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
      user: {
        select: { id: true, email: true, name: true },
      },
    },
  });

  return profiles.map((p) => ({
    id: p.id,
    userId: p.userId,
    companyId: p.companyId,
    company: p.company,
    jobTitle: p.jobTitle,
    department: p.department,
    linkedinUrl: p.linkedinUrl,
    verificationStatus: p.verificationStatus,
    verificationNote: p.verificationNote,
    isActive: p.isActive,
    targetSkills: p.targetSkills,
    minExperience: p.minExperience,
    maxExperience: p.maxExperience,
    monthlyLimit: p.monthlyLimit,
    referralsThisMonth: p.referralsThisMonth,
    notes: p.notes,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    user: p.user,
  }));
}

export async function verifyReferrer(
  profileId: string,
  data: VerifyReferrerRequest,
): Promise<ReferrerAdminView> {
  const profile = await prisma.referrerProfile.update({
    where: { id: profileId },
    data: {
      verificationStatus: data.status,
      verificationNote: data.note || null,
      isActive: data.status === "VERIFIED",
    },
    include: {
      company: {
        select: { id: true, name: true, slug: true, logoUrl: true },
      },
      user: {
        select: { id: true, email: true, name: true },
      },
    },
  });

  if (data.status === "VERIFIED") {
    await prisma.user.update({
      where: { id: profile.userId },
      data: {
        neatboardRole:
          profile.user.name && profile.user.name.length > 0
            ? "REFERRER"
            : "REFERRER",
      },
    });
  }

  return {
    id: profile.id,
    userId: profile.userId,
    companyId: profile.companyId,
    company: profile.company,
    jobTitle: profile.jobTitle,
    department: profile.department,
    linkedinUrl: profile.linkedinUrl,
    verificationStatus: profile.verificationStatus,
    verificationNote: profile.verificationNote,
    isActive: profile.isActive,
    targetSkills: profile.targetSkills,
    minExperience: profile.minExperience,
    maxExperience: profile.maxExperience,
    monthlyLimit: profile.monthlyLimit,
    referralsThisMonth: profile.referralsThisMonth,
    notes: profile.notes,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
    user: profile.user,
  };
}

export async function getReferrerStats(): Promise<ReferrerStats> {
  const [total, pending, verified, rejected, active] = await Promise.all([
    prisma.referrerProfile.count(),
    prisma.referrerProfile.count({ where: { verificationStatus: "PENDING" } }),
    prisma.referrerProfile.count({ where: { verificationStatus: "VERIFIED" } }),
    prisma.referrerProfile.count({ where: { verificationStatus: "REJECTED" } }),
    prisma.referrerProfile.count({ where: { isActive: true } }),
  ]);

  return {
    totalReferrers: total,
    pendingReferrers: pending,
    verifiedReferrers: verified,
    rejectedReferrers: rejected,
    activeReferrers: active,
  };
}

export async function deleteReferrerProfile(userId: string): Promise<void> {
  await prisma.referrerProfile.delete({
    where: { userId },
  });
}

export async function getPublicReferrers(
  filters?: ReferrerDirectoryFilters,
): Promise<ReferrerPublicView[]> {
  const where: any = {
    verificationStatus: "VERIFIED",
    isActive: true,
  };

  if (filters?.companyId) {
    where.companyId = filters.companyId;
  }

  if (filters?.skill) {
    where.targetSkills = { has: filters.skill };
  }

  if (filters?.minExperience !== undefined) {
    where.minExperience = { lte: filters.minExperience };
  }

  if (filters?.maxExperience !== undefined) {
    where.maxExperience = { gte: filters.maxExperience };
  }

  const profiles = await prisma.referrerProfile.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      company: {
        select: { id: true, name: true, logoUrl: true },
      },
    },
  });

  return profiles.map((p) => ({
    id: p.id,
    company: p.company,
    jobTitle: p.jobTitle,
    department: p.department,
    targetSkills: p.targetSkills,
    minExperience: p.minExperience,
    maxExperience: p.maxExperience,
    monthlyLimit: p.monthlyLimit,
    referralsThisMonth: p.referralsThisMonth,
    availableSlots: Math.max(0, p.monthlyLimit - p.referralsThisMonth),
    notes: p.notes,
  }));
}

export async function getPublicReferrerById(
  profileId: string,
): Promise<ReferrerDetail | null> {
  const profile = await prisma.referrerProfile.findFirst({
    where: {
      id: profileId,
      verificationStatus: "VERIFIED",
      isActive: true,
    },
    include: {
      company: {
        select: { id: true, name: true, logoUrl: true },
      },
    },
  });

  if (!profile) return null;

  return {
    id: profile.id,
    company: profile.company,
    jobTitle: profile.jobTitle,
    department: profile.department,
    targetSkills: profile.targetSkills,
    minExperience: profile.minExperience,
    maxExperience: profile.maxExperience,
    monthlyLimit: profile.monthlyLimit,
    referralsThisMonth: profile.referralsThisMonth,
    availableSlots: Math.max(
      0,
      profile.monthlyLimit - profile.referralsThisMonth,
    ),
    notes: profile.notes,
    linkedinUrl: profile.linkedinUrl,
  };
}

export async function getUniqueSkills(): Promise<string[]> {
  const profiles = await prisma.referrerProfile.findMany({
    where: {
      verificationStatus: "VERIFIED",
      isActive: true,
    },
    select: { targetSkills: true },
  });

  const skillsSet = new Set<string>();
  profiles.forEach((p) => {
    p.targetSkills.forEach((s) => skillsSet.add(s));
  });

  return Array.from(skillsSet).sort();
}
