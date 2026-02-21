import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { UserActions } from "@/components/admin/user-actions";
import Link from "next/link";
import { ArrowLeft, User, Mail, Calendar, Shield } from "lucide-react";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  await requireAdmin();

  const { userId } = await params;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      referrerProfile: {
        include: { company: true },
      },
      candidateProfile: true,
      _count: {
        select: {
          applications: true,
          savedJobs: true,
          referralRequestsSent: true,
          referralRequestsRecv: true,
        },
      },
    },
  });

  if (!user) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/users"
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Users
        </Link>
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
          <h2 className="font-semibold text-slate-900 mb-2">User Not Found</h2>
          <p className="text-slate-600">The user does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/users"
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Users
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-slate-400" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-display font-bold text-slate-900">
                  {user.name || "Anonymous User"}
                </h1>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      user.neatboardRole === "ADMIN"
                        ? "bg-purple-100 text-purple-700"
                        : user.neatboardRole === "REFERRER"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {user.neatboardRole}
                  </span>
                  {user.suspendedAt && (
                    <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">
                      Suspended
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Activity</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">Applications</span>
                <span className="text-sm font-medium text-slate-900">
                  {user._count.applications}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">Saved Jobs</span>
                <span className="text-sm font-medium text-slate-900">
                  {user._count.savedJobs}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">Referrals Sent</span>
                <span className="text-sm font-medium text-slate-900">
                  {user._count.referralRequestsSent}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">
                  Referrals Received
                </span>
                <span className="text-sm font-medium text-slate-900">
                  {user._count.referralRequestsRecv}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Profile</h2>
            {user.referrerProfile ? (
              <div className="space-y-2">
                <p className="text-sm text-slate-600">
                  Referrer at {user.referrerProfile.company.name}
                </p>
                <p className="text-sm text-slate-600">
                  {user.referrerProfile.jobTitle}
                </p>
              </div>
            ) : user.candidateProfile ? (
              <div className="space-y-2">
                <p className="text-sm text-slate-600">Candidate Profile</p>
                <p className="text-sm text-slate-600">
                  {user.candidateProfile.skills.length} skills
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No profile yet</p>
            )}
          </div>
        </div>

        <div>
          <UserActions
            userId={user.id}
            currentRole={user.neatboardRole}
            isSuspended={!!user.suspendedAt}
          />
        </div>
      </div>
    </div>
  );
}
