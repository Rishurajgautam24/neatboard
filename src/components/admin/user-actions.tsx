"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Shield,
  Trash2,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";

interface UserActionsProps {
  userId: string;
  currentRole: string;
  isSuspended: boolean;
}

export function UserActions({
  userId,
  currentRole,
  isSuspended,
}: UserActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const handleAction = async (action: string, data?: any) => {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...data }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Action failed");
        return;
      }

      router.refresh();
    } catch (error) {
      alert("Action failed");
    } finally {
      setLoading(null);
      setShowRoleMenu(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this user? This action cannot be undone.",
      )
    ) {
      return;
    }
    setLoading("DELETE");
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Delete failed");
        return;
      }

      router.push("/admin/users");
    } catch (error) {
      alert("Delete failed");
    } finally {
      setLoading(null);
    }
  };

  const roles = ["CANDIDATE", "REFERRER", "BOTH", "ADMIN"];

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <h2 className="font-semibold text-slate-900 mb-4">Admin Actions</h2>
      <div className="space-y-3">
        {isSuspended ? (
          <button
            onClick={() => handleAction("UNSUSPEND")}
            disabled={loading === "UNSUSPEND"}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {loading === "UNSUSPEND" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            Unsuspend User
          </button>
        ) : (
          <button
            onClick={() => handleAction("SUSPEND")}
            disabled={loading === "SUSPEND"}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm font-medium hover:bg-yellow-700 disabled:opacity-50"
          >
            {loading === "SUSPEND" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            Suspend User
          </button>
        )}

        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            disabled={loading === "CHANGE_ROLE"}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 disabled:opacity-50"
          >
            {loading === "CHANGE_ROLE" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Shield className="w-4 h-4" />
            )}
            Change Role ({currentRole})
          </button>
          {showRoleMenu && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => handleAction("CHANGE_ROLE", { role })}
                  className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg ${
                    role === currentRole
                      ? "bg-slate-100 font-medium"
                      : "text-slate-700"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleDelete}
          disabled={loading === "DELETE"}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
        >
          {loading === "DELETE" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
          Delete User
        </button>
      </div>
    </div>
  );
}
