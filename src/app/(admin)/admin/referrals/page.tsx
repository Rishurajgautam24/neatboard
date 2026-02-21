import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import Link from "next/link";

export default async function AdminReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; company?: string; page?: string }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const status = params.status || "";
  const companyId = params.company || "";
  const page = parseInt(params.page || "1");
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (status) {
    where.status = status;
  }
  if (companyId) {
    where.referrerProfile = { companyId };
  }

  const [referrals, total, companies] = await Promise.all([
    prisma.referralRequest.findMany({
      where,
      include: {
        candidate: { select: { id: true, name: true, email: true } },
        referrerProfile: {
          include: { company: { select: { id: true, name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.referralRequest.count({ where }),
    prisma.company.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
            Pending
          </span>
        );
      case "ACCEPTED":
        return (
          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
            Accepted
          </span>
        );
      case "DECLINED":
        return (
          <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">
            Declined
          </span>
        );
      case "REFERRED":
        return (
          <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
            Referred
          </span>
        );
      case "COMPLETED":
        return (
          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
            Completed
          </span>
        );
      default:
        return (
          <span className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded-full">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Referrals
        </h1>
        <p className="text-slate-600">Manage referral requests</p>
      </div>

      <div className="bg-white rounded-lg border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <form className="flex gap-4">
            <select
              name="status"
              defaultValue={status}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="DECLINED">Declined</option>
              <option value="REFERRED">Referred</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <select
              name="company"
              defaultValue={companyId}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">All Companies</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
            >
              Filter
            </button>
          </form>
        </div>

        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Candidate
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Company
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Payment
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {referrals.map((referral) => (
              <tr key={referral.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-slate-900">
                    {referral.candidate.name || "Anonymous"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {referral.candidate.email}
                  </p>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {referral.referrerProfile.company.name}
                </td>
                <td className="px-4 py-3">{getStatusBadge(referral.status)}</td>
                <td className="px-4 py-3">
                  {referral.paymentStatus === "COMPLETED" ? (
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                      Paid
                    </span>
                  ) : referral.paymentStatus === "PENDING" ? (
                    <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                      Pending
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded-full">
                      {referral.paymentStatus}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {new Date(referral.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing {skip + 1} to {Math.min(skip + limit, total)} of {total}{" "}
              referrals
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/referrals?page=${page - 1}`}
                  className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/admin/referrals?page=${page + 1}`}
                  className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
