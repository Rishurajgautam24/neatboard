import { ReferrerDirectory } from "@/components/board/referrer/ReferrerDirectory";
import { ReferrerDirectorySkeleton } from "@/components/board/referrer/ReferrerDirectorySkeleton";
import { Suspense } from "react";

interface ReferralsPageProps {
  searchParams: Promise<{ companyId?: string; skill?: string }>;
}

export default async function ReferralsPage({
  searchParams,
}: ReferralsPageProps) {
  const params = await searchParams;
  const companyId = params.companyId;
  const skill = params.skill;

  const queryParams = new URLSearchParams();
  if (companyId) queryParams.set("companyId", companyId);
  if (skill) queryParams.set("skill", skill);

  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

  const response = await fetch(
    `${baseUrl}/api/board/referrals?${queryParams.toString()}`,
    { cache: "no-store" },
  );

  const data = await response.json();

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">REFERRAL MARKETPLACE</span>
          <div className="flex-1 h-px bg-ash" />
        </div>
        <p className="text-graphite">
          Connect with verified referrers at top companies
        </p>
      </div>

      <ReferrerDirectory
        referrers={data.referrers}
        companies={data.companies}
        skills={data.skills}
      />
    </div>
  );
}
