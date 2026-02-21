"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { ReferrerCard } from "./ReferrerCard";
import type { ReferrerPublicView } from "@/modules/referrer/referrer.types";

interface ReferrerDirectoryProps {
  referrers: ReferrerPublicView[];
  companies: { id: string; name: string }[];
  skills: string[];
}

export function ReferrerDirectory({
  referrers: initialReferrers,
  companies,
  skills,
}: ReferrerDirectoryProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [companyId, setCompanyId] = useState(
    searchParams.get("companyId") || "",
  );
  const [selectedSkill, setSelectedSkill] = useState(
    searchParams.get("skill") || "",
  );
  const [isFiltered, setIsFiltered] = useState(false);

  const handleFilter = () => {
    const params = new URLSearchParams();
    if (companyId) params.set("companyId", companyId);
    if (selectedSkill) params.set("skill", selectedSkill);
    router.push(`/board/referrals?${params.toString()}`);
    setIsFiltered(true);
  };

  const handleClear = () => {
    setCompanyId("");
    setSelectedSkill("");
    router.push("/board/referrals");
    setIsFiltered(false);
  };

  const hasFilters = companyId || selectedSkill;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-ash p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="label-mono block mb-1.5">Company</label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
            >
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="label-mono block mb-1.5">Skill</label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
            >
              <option value="">All Skills</option>
              {skills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleFilter}
              className="px-4 py-2 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
            >
              Filter
            </button>
            {hasFilters && (
              <button
                onClick={handleClear}
                className="px-3 py-2 border border-ash text-graphite hover:bg-ash transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-sm text-graphite">
            {initialReferrers.length} referrer
            {initialReferrers.length !== 1 ? "s" : ""} available
          </span>
        </div>

        {initialReferrers.length === 0 ? (
          <div className="bg-white border border-ash p-8 text-center">
            <p className="text-graphite">No referrers match your criteria.</p>
            {hasFilters && (
              <button
                onClick={handleClear}
                className="text-signal hover:underline mt-2 text-sm"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {initialReferrers.map((referrer) => (
              <ReferrerCard key={referrer.id} referrer={referrer} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
