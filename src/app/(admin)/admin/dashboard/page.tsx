import { getAdminStats } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import {
  Users,
  Building2,
  Briefcase,
  UserPlus,
  Handshake,
  TrendingUp,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      neatboardRole: true,
    },
  });

  const recentReferrers = await prisma.referrerProfile.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      company: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  const recentScrapeLogs = await prisma.scrapeLog.findMany({
    orderBy: { startedAt: "desc" },
    take: 5,
    include: {
      company: { select: { name: true } },
    },
  });

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      subValue: `${stats.activeUsers} active`,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Companies",
      value: stats.totalCompanies,
      subValue: `${stats.activeCompanies} active`,
      icon: Building2,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      label: "Jobs",
      value: stats.totalJobs,
      subValue: `${stats.activeJobs} active`,
      icon: Briefcase,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      label: "Referrers",
      value: stats.totalReferrers,
      subValue: `${stats.pendingReferrers} pending`,
      icon: UserPlus,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      label: "Referrals",
      value: stats.totalReferrals,
      subValue: `${stats.pendingReferrals} pending`,
      icon: Handshake,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
    },
    {
      label: "New This Month",
      value: stats.newUsersThisMonth,
      subValue: "users",
      icon: TrendingUp,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Dashboard
        </h1>
        <p className="text-slate-600">Overview of your platform</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-lg border border-slate-200 p-4"
          >
            <div
              className={`w-10 h-10 ${stat.bgColor} rounded-lg flex items-center justify-center mb-3`}
            >
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-600">{stat.label}</p>
            <p className="text-xs text-slate-500">{stat.subValue}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="font-semibold text-slate-900 mb-4">Recent Users</h2>
          <div className="space-y-3">
            {recentUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {user.name || "Anonymous"}
                  </p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2 py-1 bg-slate-100 rounded-full text-slate-600">
                    {user.neatboardRole}
                  </span>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
            {recentUsers.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">
                No users yet
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="font-semibold text-slate-900 mb-4">
            Recent Referrers
          </h2>
          <div className="space-y-3">
            {recentReferrers.map((referrer) => (
              <div
                key={referrer.id}
                className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {referrer.user.name || "Anonymous"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {referrer.company.name}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      referrer.verificationStatus === "VERIFIED"
                        ? "bg-green-100 text-green-700"
                        : referrer.verificationStatus === "PENDING"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {referrer.verificationStatus}
                  </span>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(referrer.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
            {recentReferrers.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">
                No referrers yet
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4 lg:col-span-2">
          <h2 className="font-semibold text-slate-900 mb-4">Recent Scrapes</h2>
          <div className="space-y-3">
            {recentScrapeLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {log.company.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {log.jobsFetched} jobs fetched
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    {log.status === "SUCCESS" ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : log.status === "FAILED" ? (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    ) : (
                      <span className="text-xs text-yellow-600">Running</span>
                    )}
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        log.status === "SUCCESS"
                          ? "bg-green-100 text-green-700"
                          : log.status === "FAILED"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(log.startedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            {recentScrapeLogs.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">
                No scrapes yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
