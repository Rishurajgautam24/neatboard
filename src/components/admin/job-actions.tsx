"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Trash2,
  CheckCircle,
  Loader2,
  MapPin,
  Building2,
  DollarSign,
  Clock,
  ExternalLink,
} from "lucide-react";

interface JobActionsProps {
  jobId: string;
  isActive: boolean;
}

export function JobActions({ jobId, isActive }: JobActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleAction = async (action: string) => {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this job? This action cannot be undone.",
      )
    ) {
      return;
    }
    setLoading("DELETE");
    try {
      const res = await fetch(`/api/admin/jobs/${jobId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Delete failed");
        return;
      }

      router.push("/admin/jobs");
    } catch (error) {
      alert("Delete failed");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <h2 className="font-semibold text-slate-900 mb-4">Admin Actions</h2>
      <div className="space-y-3">
        {isActive ? (
          <button
            onClick={() => handleAction("DEACTIVATE")}
            disabled={loading === "DEACTIVATE"}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm font-medium hover:bg-yellow-700 disabled:opacity-50"
          >
            {loading === "DEACTIVATE" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            Deactivate Job
          </button>
        ) : (
          <button
            onClick={() => handleAction("REACTIVATE")}
            disabled={loading === "REACTIVATE"}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {loading === "REACTIVATE" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            Reactivate Job
          </button>
        )}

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
          Delete Job
        </button>
      </div>
    </div>
  );
}

interface JobDetailClientProps {
  job: {
    id: string;
    title: string;
    description: string | null;
    location: string | null;
    jobType: string | null;
    salaryMin: number | null;
    salaryMax: number | null;
    isActive: boolean;
    postedDate: Date | null;
    applicationUrl: string | null;
    company: {
      name: string;
      logoUrl: string | null;
    };
    _count: {
      applications: number;
      savedBy: number;
    };
  };
}

export function JobDetailClient({ job }: JobDetailClientProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-slate-900">
                {job.title}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <Building2 className="w-4 h-4" />
                  {job.company.name}
                </span>
                {job.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </span>
                )}
              </div>
            </div>
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                job.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {job.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Job Details</h2>
          <div className="grid grid-cols-2 gap-4">
            {job.jobType && (
              <div>
                <p className="text-xs text-slate-500 uppercase">Job Type</p>
                <p className="text-sm text-slate-900">{job.jobType}</p>
              </div>
            )}
            {job.salaryMin && job.salaryMax && (
              <div>
                <p className="text-xs text-slate-500 uppercase">Salary Range</p>
                <p className="text-sm text-slate-900 flex items-center gap-1">
                  <DollarSign className="w-3 h-3" />
                  {job.salaryMin.toLocaleString()} -{" "}
                  {job.salaryMax.toLocaleString()}
                </p>
              </div>
            )}
            {job.postedDate && (
              <div>
                <p className="text-xs text-slate-500 uppercase">Posted Date</p>
                <p className="text-sm text-slate-900 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(job.postedDate).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {job.description && (
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Description</h2>
            <div className="prose prose-sm max-w-none text-slate-600">
              <p className="whitespace-pre-wrap">{job.description}</p>
            </div>
          </div>
        )}

        {job.applicationUrl && (
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Application</h2>
            <a
              href={job.applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              Apply Now
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <JobActions jobId={job.id} isActive={job.isActive} />

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Statistics</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Applications</span>
              <span className="text-sm font-medium text-slate-900">
                {job._count.applications}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Saved By</span>
              <span className="text-sm font-medium text-slate-900">
                {job._count.savedBy}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
