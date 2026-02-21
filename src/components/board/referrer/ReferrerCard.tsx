import Link from "next/link";
import { Building2, MapPin } from "lucide-react";
import type { ReferrerPublicView } from "@/modules/referrer/referrer.types";

interface ReferrerCardProps {
  referrer: ReferrerPublicView;
}

export function ReferrerCard({ referrer }: ReferrerCardProps) {
  const hasSlots = referrer.availableSlots > 0;

  return (
    <Link
      href={`/board/referrals/${referrer.id}`}
      className="block card-accent bg-white border border-ash p-4 sm:p-6 hover:border-graphite/30 hover:shadow-lg transition-all group cursor-pointer"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Building2 size={14} className="text-graphite/50" />
            <span className="text-sm text-graphite">
              {referrer.company.name}
            </span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-ink mt-1 group-hover:text-signal transition-colors">
            {referrer.jobTitle}
          </h3>
          {referrer.department && (
            <p className="text-xs text-graphite/60 mt-0.5">
              {referrer.department}
            </p>
          )}

          <div className="flex flex-wrap gap-1 mt-3">
            {referrer.targetSkills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest bg-ash text-graphite"
              >
                {skill}
              </span>
            ))}
            {referrer.targetSkills.length > 4 && (
              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest bg-ash text-graphite/60">
                +{referrer.targetSkills.length - 4}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-graphite">
            <span>
              Exp: {referrer.minExperience}-{referrer.maxExperience} yrs
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div
            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-mono uppercase tracking-widest ${
              hasSlots
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-ash text-graphite/50 border border-ash"
            }`}
          >
            {hasSlots ? `${referrer.availableSlots} slots` : "Full"}
          </div>
        </div>
      </div>

      {referrer.notes && (
        <p className="mt-3 pt-3 border-t border-ash text-xs text-graphite/60 line-clamp-2">
          {referrer.notes}
        </p>
      )}
    </Link>
  );
}
