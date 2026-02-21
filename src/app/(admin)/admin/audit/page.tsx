import { requireAdmin } from "@/lib/admin-auth";
import { getAuditLogs } from "@/lib/audit-log";
import Link from "next/link";
import {
  Search,
  Filter,
  User,
  Briefcase,
  Building2,
  Settings,
  RefreshCw,
} from "lucide-react";

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    action?: string;
    targetType?: string;
  }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const action = params.action || "";
  const targetType = params.targetType || "";

  const { logs, total } = await getAuditLogs({
    page,
    limit: 20,
    action: action || undefined,
    targetType: targetType || undefined,
  });

  const totalPages = Math.ceil(total / 20);

  const getTargetIcon = (type: string) => {
    switch (type) {
      case "User":
        return <User className="w-4 h-4" />;
      case "Job":
        return <Briefcase className="w-4 h-4" />;
      case "Company":
        return <Building2 className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  const getActionBadge = (action: string) => {
    if (
      action.includes("SUSPENDED") ||
      action.includes("DEACTIVATED") ||
      action.includes("DELETED")
    ) {
      return (
        <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">
          {action}
        </span>
      );
    }
    if (action.includes("CREATED") || action.includes("ADDED")) {
      return (
        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
          {action}
        </span>
      );
    }
    if (action.includes("CHANGED") || action.includes("UPDATED")) {
      return (
        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
          {action}
        </span>
      );
    }
    return (
      <span className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded-full">
        {action}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Audit Logs
        </h1>
        <p className="text-slate-600">Track admin actions</p>
      </div>

      <div className="bg-white rounded-lg border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <form className="flex gap-4">
            <select
              name="targetType"
              defaultValue={targetType}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">All Types</option>
              <option value="User">User</option>
              <option value="Job">Job</option>
              <option value="Company">Company</option>
            </select>
            <select
              name="action"
              defaultValue={action}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">All Actions</option>
              <option value="USER_SUSPENDED">User Suspended</option>
              <option value="USER_UNSUSPENDED">User Unsuspended</option>
              <option value="USER_ROLE_CHANGED">Role Changed</option>
              <option value="USER_DELETED">User Deleted</option>
              <option value="JOB_DEACTIVATED">Job Deactivated</option>
              <option value="JOB_REACTIVATED">Job Reactivated</option>
              <option value="JOB_DELETED">Job Deleted</option>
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
                Admin
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Action
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Target
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Details
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-slate-900">
                    {log.admin.name || "Admin"}
                  </p>
                  <p className="text-xs text-slate-500">{log.admin.email}</p>
                </td>
                <td className="px-4 py-3">{getActionBadge(log.action)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    {getTargetIcon(log.targetType)}
                    <span>{log.targetType}</span>
                    {log.targetId && (
                      <span className="text-xs text-slate-400">
                        ({log.targetId.slice(0, 8)}...)
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {log.details && Object.keys(log.details).length > 0 ? (
                    <pre className="text-xs bg-slate-50 p-2 rounded overflow-x-auto max-w-xs">
                      {JSON.stringify(log.details, null, 1)}
                    </pre>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {logs.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No audit logs found
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/audit?page=${page - 1}${action ? `&action=${action}` : ""}${targetType ? `&targetType=${targetType}` : ""}`}
                  className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/admin/audit?page=${page + 1}${action ? `&action=${action}` : ""}${targetType ? `&targetType=${targetType}` : ""}`}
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
