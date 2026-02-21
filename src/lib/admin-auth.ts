import { getCurrentUser } from "@/actions/auth.actions";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { neatboardRole: true },
  });

  if (!dbUser || dbUser.neatboardRole !== "ADMIN") {
    redirect("/dashboard");
  }

  return user;
}

export async function requireSuperAdmin() {
  const user = await requireAdmin();

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { neatboardRole: true },
  });

  if (dbUser?.neatboardRole !== "ADMIN") {
    redirect("/admin/dashboard");
  }

  return user;
}

export async function isAdmin(): Promise<boolean> {
  try {
    const user = await getCurrentUser();
    if (!user) return false;

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { neatboardRole: true },
    });

    return dbUser?.neatboardRole === "ADMIN";
  } catch {
    return false;
  }
}

export async function getAdminStats() {
  const [
    totalUsers,
    activeUsers,
    newUsersThisMonth,
    totalCompanies,
    activeCompanies,
    totalJobs,
    activeJobs,
    newJobsThisWeek,
    totalReferrers,
    activeReferrers,
    pendingReferrers,
    totalReferrals,
    pendingReferrals,
    completedReferrals,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({
      where: { suspendedAt: null },
    }),
    prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
    prisma.company.count(),
    prisma.company.count({ where: { isActive: true } }),
    prisma.job.count(),
    prisma.job.count({ where: { isActive: true } }),
    prisma.job.count({
      where: {
        postedDate: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
    prisma.referrerProfile.count(),
    prisma.referrerProfile.count({
      where: { verificationStatus: "VERIFIED", isActive: true },
    }),
    prisma.referrerProfile.count({
      where: { verificationStatus: "PENDING" },
    }),
    prisma.referralRequest.count(),
    prisma.referralRequest.count({
      where: { status: "PENDING" },
    }),
    prisma.referralRequest.count({
      where: { status: "COMPLETED" },
    }),
  ]);

  return {
    totalUsers,
    activeUsers,
    newUsersThisMonth,
    totalCompanies,
    activeCompanies,
    totalJobs,
    activeJobs,
    newJobsThisWeek,
    totalReferrers,
    activeReferrers,
    pendingReferrers,
    totalReferrals,
    pendingReferrals,
    completedReferrals,
  };
}
