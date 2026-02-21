"use client";

import { Building2, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { MatchScoreResult } from "@/modules/candidate/candidate.types";

interface MatchResultsProps {
  matches: MatchScoreResult[];
}

export function MatchResults({ matches }: MatchResultsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200";
    if (score >= 60) return "bg-yellow-50 border-yellow-200";
    return "bg-ash/20 border-ash";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent Match";
    if (score >= 60) return "Good Match";
    return "Potential Match";
  };

  if (matches.length === 0) {
    return (
      <div className="bg-white border border-ash p-6 text-center">
        <p className="text-graphite text-sm">
          No matches found yet. Try updating your profile with more skills or
          target companies.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {matches.map((match) => (
        <div
          key={`${match.referrerId}-${match.candidateId}`}
          className={`border p-4 ${getScoreColor(match.matchScore)}`}
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-display font-bold text-ink">
                Referral Opportunity
              </h3>
              <div className="flex items-center gap-2 text-sm text-graphite mt-1">
                <Building2 size={14} />
                <span>Company Match</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-ink">
                {match.matchScore}%
              </div>
              <div className="text-xs label-mono text-graphite">
                {getScoreLabel(match.matchScore)}
              </div>
            </div>
          </div>

          {match.details.matchingSkills.length > 0 && (
            <div className="mb-3">
              <p className="text-xs label-mono text-graphite mb-1">
                MATCHED SKILLS
              </p>
              <div className="flex flex-wrap gap-1">
                {match.details.matchingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 text-xs font-mono bg-white border border-ash text-ink"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-ash/30">
            <div className="flex items-center gap-4 text-xs text-graphite">
              <span>Skills: {match.skillMatch}/40</span>
              <span>Experience: {match.experienceMatch}/30</span>
              <span>Company: {match.companyInterest}/20</span>
            </div>
            <Link
              href={`/board/referrals`}
              className="flex items-center gap-1 text-sm font-semibold text-ink hover:underline"
            >
              Browse Referrers <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
