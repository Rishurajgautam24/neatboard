import { prisma } from "@/lib/db";
import type {
  CandidateProfileSummary,
  CreateCandidateProfileRequest,
  UpdateCandidateProfileRequest,
  MatchScoreResult,
} from "./candidate.types";

export async function getCandidateProfile(
  userId: string,
): Promise<CandidateProfileSummary | null> {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
  });

  if (!profile) return null;

  return {
    id: profile.id,
    userId: profile.userId,
    targetCompanies: profile.targetCompanies,
    targetRoles: profile.targetRoles,
    skills: profile.skills,
    yearsExperience: profile.yearsExperience,
    location: profile.location,
    resumeUrl: profile.resumeUrl,
    notifyMatches: profile.notifyMatches,
    notifyFrequency: profile.notifyFrequency,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function createOrUpdateCandidateProfile(
  userId: string,
  data: CreateCandidateProfileRequest,
): Promise<CandidateProfileSummary> {
  const profile = await prisma.candidateProfile.upsert({
    where: { userId },
    create: {
      userId,
      targetCompanies: data.targetCompanies || [],
      targetRoles: data.targetRoles || [],
      skills: data.skills || [],
      yearsExperience: data.yearsExperience ?? 0,
      location: data.location || null,
      resumeUrl: data.resumeUrl || null,
      notifyMatches: data.notifyMatches ?? true,
      notifyFrequency: data.notifyFrequency ?? "WEEKLY",
    },
    update: {
      targetCompanies: data.targetCompanies,
      targetRoles: data.targetRoles,
      skills: data.skills,
      yearsExperience: data.yearsExperience,
      location: data.location,
      resumeUrl: data.resumeUrl,
      notifyMatches: data.notifyMatches,
      notifyFrequency: data.notifyFrequency,
    },
  });

  return {
    id: profile.id,
    userId: profile.userId,
    targetCompanies: profile.targetCompanies,
    targetRoles: profile.targetRoles,
    skills: profile.skills,
    yearsExperience: profile.yearsExperience,
    location: profile.location,
    resumeUrl: profile.resumeUrl,
    notifyMatches: profile.notifyMatches,
    notifyFrequency: profile.notifyFrequency,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function scoreMatch(
  candidateId: string,
  referrerId: string,
): Promise<MatchScoreResult | null> {
  const candidate = await prisma.candidateProfile.findUnique({
    where: { userId: candidateId },
  });

  if (!candidate) return null;

  const referrer = await prisma.referrerProfile.findUnique({
    where: { id: referrerId },
    include: { company: true },
  });

  if (!referrer) return null;

  const candidateSkillsLower = candidate.skills.map((s) => s.toLowerCase());
  const referrerSkillsLower = referrer.targetSkills.map((s) => s.toLowerCase());

  const matchingSkills = candidate.skills.filter((skill) =>
    referrerSkillsLower.includes(skill.toLowerCase()),
  );

  const skillMatch = Math.min(
    40,
    Math.round(
      (matchingSkills.length / Math.max(referrerSkillsLower.length, 1)) * 40,
    ),
  );

  const inExperienceRange =
    candidate.yearsExperience >= referrer.minExperience &&
    candidate.yearsExperience <= referrer.maxExperience;
  const experienceMatch = inExperienceRange ? 30 : 0;

  const companyInterest = candidate.targetCompanies.includes(referrer.companyId)
    ? 20
    : candidate.targetCompanies.some((c) =>
          referrer.company.name.toLowerCase().includes(c.toLowerCase()),
        )
      ? 10
      : 0;

  const totalScore = skillMatch + experienceMatch + companyInterest;

  return {
    referrerId,
    candidateId,
    matchScore: totalScore,
    skillMatch,
    experienceMatch,
    companyInterest,
    details: {
      matchingSkills,
      experienceInRange: inExperienceRange,
      targetsCompany: candidate.targetCompanies.includes(referrer.companyId),
    },
  };
}

export async function calculateAllMatches(
  candidateId: string,
): Promise<MatchScoreResult[]> {
  const candidate = await prisma.candidateProfile.findUnique({
    where: { userId: candidateId },
  });

  if (!candidate || !candidate.notifyMatches) return [];

  const referrers = await prisma.referrerProfile.findMany({
    where: {
      verificationStatus: "VERIFIED",
      isActive: true,
    },
    include: { company: true },
  });

  const matches: MatchScoreResult[] = [];

  for (const referrer of referrers) {
    const score = await scoreMatch(candidateId, referrer.id);
    if (score && score.matchScore >= 60) {
      matches.push(score);
    }
  }

  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

export async function runMatchingEngine(): Promise<{
  matchesCreated: number;
  notificationsSent: number;
}> {
  const candidates = await prisma.candidateProfile.findMany({
    where: { notifyMatches: true },
  });

  let matchesCreated = 0;
  let notificationsSent = 0;

  for (const candidate of candidates) {
    const matches = await calculateAllMatches(candidate.userId);

    for (const match of matches) {
      if (match.matchScore >= 80) {
        const existing = await prisma.referralMatch.findUnique({
          where: {
            referrerProfileId_candidateId: {
              referrerProfileId: match.referrerId,
              candidateId: match.candidateId,
            },
          },
        });

        if (!existing) {
          await prisma.referralMatch.create({
            data: {
              referrerProfileId: match.referrerId,
              candidateId: match.candidateId,
              matchScore: match.matchScore,
            },
          });
          matchesCreated++;

          if (candidate.notifyFrequency === "INSTANT") {
            notificationsSent++;
          }
        }
      }
    }
  }

  return { matchesCreated, notificationsSent };
}

export async function getCandidateMatches(
  candidateId: string,
): Promise<MatchScoreResult[]> {
  const matches = await prisma.referralMatch.findMany({
    where: { candidateId },
    orderBy: { matchScore: "desc" },
  });

  const results: MatchScoreResult[] = [];

  for (const match of matches) {
    const referrer = await prisma.referrerProfile.findUnique({
      where: { id: match.referrerProfileId },
      include: { company: true },
    });

    if (referrer) {
      const candidate = await prisma.candidateProfile.findUnique({
        where: { userId: candidateId },
      });

      const candidateSkillsLower =
        candidate?.skills.map((s) => s.toLowerCase()) || [];
      const referrerSkillsLower = referrer.targetSkills.map((s) =>
        s.toLowerCase(),
      );

      const matchingSkills =
        candidate?.skills.filter((skill) =>
          referrerSkillsLower.includes(skill.toLowerCase()),
        ) || [];

      results.push({
        referrerId: match.referrerProfileId,
        candidateId: match.candidateId,
        matchScore: match.matchScore,
        skillMatch: Math.min(
          40,
          Math.round(
            (matchingSkills.length / Math.max(referrerSkillsLower.length, 1)) *
              40,
          ),
        ),
        experienceMatch:
          candidate &&
          candidate.yearsExperience >= referrer.minExperience &&
          candidate.yearsExperience <= referrer.maxExperience
            ? 30
            : 0,
        companyInterest: candidate?.targetCompanies.includes(referrer.companyId)
          ? 20
          : 0,
        details: {
          matchingSkills,
          experienceInRange: candidate
            ? candidate.yearsExperience >= referrer.minExperience &&
              candidate.yearsExperience <= referrer.maxExperience
            : false,
          targetsCompany:
            candidate?.targetCompanies.includes(referrer.companyId) || false,
        },
      });
    }
  }

  return results;
}
