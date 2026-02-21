"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle,
  Loader2,
  Building2,
  Globe,
  Briefcase,
  UserPlus,
} from "lucide-react";

interface CompanyActionsProps {
  companyId: string;
  isActive: boolean;
}

export function CompanyActions({ companyId, isActive }: CompanyActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleAction = async (action: string) => {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/companies/${companyId}`, {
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
            Deactivate Company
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
            Reactivate Company
          </button>
        )}
      </div>
    </div>
  );
}

interface CompanyDetailClientProps {
  company: {
    id: string;
    name: string;
    slug: string;
    careerPageUrl: string | null;
    logoUrl: string | null;
    industry: string | null;
    tier: string;
    atsType: string;
    atsIdentifier: string | null;
    isActive: boolean;
    createdAt: Date;
    _count: {
      jobs: number;
      referrerProfiles: number;
    };
  };
}

export function CompanyDetailClient({ company }: CompanyDetailClientProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center">
                {company.logoUrl ? (
                  <img
                    src={company.logoUrl}
                    alt={company.name}
                    className="w-12 h-12 object-contain"
                  />
                ) : (
                  <Building2 className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-slate-900">
                  {company.name}
                </h1>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <Globe className="w-4 h-4" />
                    {company.slug}
                  </span>
                </div>
              </div>
            </div>
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                company.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {company.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase">Industry</p>
              <p className="text-sm text-slate-900">
                {company.industry || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Tier</p>
              <p className="text-sm text-slate-900">{company.tier}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">ATS Type</p>
              <p className="text-sm text-slate-900">{company.atsType}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">ATS Identifier</p>
              <p className="text-sm text-slate-900">
                {company.atsIdentifier || "N/A"}
              </p>
            </div>
            {company.careerPageUrl && (
              <div className="col-span-2">
                <p className="text-xs text-slate-500 uppercase">Career Page</p>
                <a
                  href={company.careerPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  {company.careerPageUrl}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <CompanyActions companyId={company.id} isActive={company.isActive} />

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Statistics</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-600">Jobs</span>
              <span className="text-sm font-medium text-slate-900 ml-auto">
                {company._count.jobs}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <UserPlus className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-600">Referrers</span>
              <span className="text-sm font-medium text-slate-900 ml-auto">
                {company._count.referrerProfiles}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
