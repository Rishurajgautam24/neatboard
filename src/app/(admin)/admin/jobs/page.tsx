import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import Link from "next/link";
import { Search, MapPin, Building2 } from "lucide-react";

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; company?: string; page?: string }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const search = params.search || "";
  const companyId = params.company || "";
  const page = parseInt(params.page || "1");
  const limit = 50;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (search) {
    where.title = { contains: search, mode: "insensitive" };
  }
  if (companyId) {
    where.companyId = companyId;
  }

  const [jobs, total, companies] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        company: { select: { id: true, name: true } },
      },
      orderBy: { postedDate: "desc" },
      skip,
      take: limit,
    }),
    prisma.job.count({ where }),
    prisma.company.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Jobs</h1>
        <p className="text-slate-600">Manage job listings</p>
      </div>

      <div className="bg-white rounded-lg border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <form className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Search jobs..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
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
                Job
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Company
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Location
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Posted
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {jobs.map((job) => (
              <tr key={job.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/jobs/${job.id}`}
                    className="text-sm font-medium text-slate-900 hover:underline"
                  >
                    {job.title}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 text-sm text-slate-600">
                    <Building2 className="w-3 h-3" />
                    {job.company.name}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 text-sm text-slate-600">
                    <MapPin className="w-3 h-3" />
                    {job.location || "N/A"}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {job.isActive ? (
                    <span className="text-xs px-2 py-1 bg-green-100 rounded-full text-green-700">
                      Active
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 bg-red-100 rounded-full text-red-700">
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {job.postedDate
                    ? new Date(job.postedDate).toLocaleDateString()
                    : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing {skip + 1} to {Math.min(skip + limit, total)} of {total}{" "}
              jobs
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/jobs?page=${page - 1}${search ? `&search=${search}` : ""}`}
                  className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/admin/jobs?page=${page + 1}${search ? `&search=${search}` : ""}`}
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
