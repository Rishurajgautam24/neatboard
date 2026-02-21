import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { RefreshCw, CheckCircle, AlertCircle, Clock } from "lucide-react";

export default async function AdminScrapePage() {
  await requireAdmin();

  const recentLogs = await prisma.scrapeLog.findMany({
    orderBy: { startedAt: "desc" },
    take: 20,
    include: {
      company: { select: { name: true } },
    },
  });

  const stats = await prisma.scrapeLog.groupBy({
    by: ["status"],
    _count: true,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Scrape
        </h1>
        <p className="text-slate-600">Monitor and manage job scraping</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.status}
            className="bg-white rounded-lg border border-slate-200 p-4"
          >
            <p className="text-2xl font-bold text-slate-900">{stat._count}</p>
            <p className="text-sm text-slate-600">{stat.status}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Recent Scrapes</h2>
        </div>

        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Company
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Jobs
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Started
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Completed
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {recentLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm font-medium text-slate-900">
                  {log.company.name}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      log.status === "SUCCESS"
                        ? "bg-green-100 text-green-700"
                        : log.status === "FAILED"
                          ? "bg-red-100 text-red-700"
                          : log.status === "RUNNING"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {log.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {log.jobsFetched || 0}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {new Date(log.startedAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {log.completedAt
                    ? new Date(log.completedAt).toLocaleString()
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {recentLogs.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No scrape logs found
          </div>
        )}
      </div>
    </div>
  );
}
