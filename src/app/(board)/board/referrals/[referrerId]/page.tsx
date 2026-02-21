import { getPublicReferrerById } from "@/modules/referrer/referrer.service";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Briefcase,
  Linkedin,
  ExternalLink,
} from "lucide-react";
import { RequestReferralButton } from "@/components/board/referrer/RequestReferralButton";

interface ReferrerDetailPageProps {
  params: Promise<{ referrerId: string }>;
}

export default async function ReferrerDetailPage({
  params,
}: ReferrerDetailPageProps) {
  const { referrerId } = await params;
  const referrer = await getPublicReferrerById(referrerId);

  if (!referrer) {
    notFound();
  }

  const hasSlots = referrer.availableSlots > 0;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Link
        href="/board/referrals"
        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-graphite hover:text-ink transition-colors"
      >
        <ArrowLeft size={14} />
        Back to directory
      </Link>

      <div className="bg-white border border-ash">
        <div className="p-4 sm:p-6 border-b border-ash">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Building2 size={14} className="text-graphite/50" />
                <span className="text-sm text-graphite">
                  {referrer.company.name}
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-ink mt-1">
                {referrer.jobTitle}
              </h1>
              {referrer.department && (
                <p className="text-sm text-graphite/60 mt-0.5">
                  {referrer.department}
                </p>
              )}
            </div>

            <div
              className={`shrink-0 px-3 py-1.5 text-xs font-mono uppercase tracking-widest ${
                hasSlots
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-ash text-graphite/50 border border-ash"
              }`}
            >
              {hasSlots
                ? `${referrer.availableSlots} slots available`
                : "Currently full"}
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          <div>
            <span className="label-mono block mb-2">Target Skills</span>
            <div className="flex flex-wrap gap-2">
              {referrer.targetSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-1 text-xs font-mono uppercase tracking-widest bg-ash text-graphite"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <span className="label-mono block mb-1">Min Experience</span>
              <p className="text-ink font-medium">
                {referrer.minExperience} years
              </p>
            </div>
            <div>
              <span className="label-mono block mb-1">Max Experience</span>
              <p className="text-ink font-medium">
                {referrer.maxExperience} years
              </p>
            </div>
            <div>
              <span className="label-mono block mb-1">Monthly Limit</span>
              <p className="text-ink font-medium">
                {referrer.monthlyLimit} referrals
              </p>
            </div>
          </div>

          {referrer.notes && (
            <div>
              <span className="label-mono block mb-2">Additional Notes</span>
              <p className="text-graphite">{referrer.notes}</p>
            </div>
          )}

          {referrer.linkedinUrl && (
            <div>
              <span className="label-mono block mb-2">Verification</span>
              <a
                href={referrer.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-signal hover:underline"
              >
                <Linkedin size={16} />
                LinkedIn Profile
                <ExternalLink size={12} />
              </a>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 border-t border-ash bg-paper">
          <RequestReferralButton referrerId={referrer.id} hasSlots={hasSlots} />
        </div>
      </div>
    </div>
  );
}
