import {
  getAllReferrers,
  getReferrerStats,
} from "@/modules/referrer/referrer.service";

export default async function AdminReferrersPage() {
  const [referrers, stats] = await Promise.all([
    getAllReferrers(),
    getReferrerStats(),
  ]);

  const pendingReferrers = referrers.filter(
    (r) => r.verificationStatus === "PENDING",
  );
  const verifiedReferrers = referrers.filter(
    (r) => r.verificationStatus === "VERIFIED",
  );
  const rejectedReferrers = referrers.filter(
    (r) => r.verificationStatus === "REJECTED",
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Referrer Management
        </h1>
        <p className="text-slate-600 mt-1">
          Review and verify referrer applications
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Total" value={stats.totalReferrers} />
        <StatCard
          label="Pending"
          value={stats.pendingReferrers}
          highlight={stats.pendingReferrers > 0}
        />
        <StatCard label="Verified" value={stats.verifiedReferrers} />
        <StatCard label="Rejected" value={stats.rejectedReferrers} />
        <StatCard label="Active" value={stats.activeReferrers} />
      </div>

      {pendingReferrers.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Pending Verification ({pendingReferrers.length})
          </h2>
          <div className="space-y-3">
            {pendingReferrers.map((referrer) => (
              <ReferrerCard key={referrer.id} referrer={referrer} showActions />
            ))}
          </div>
        </section>
      )}

      {verifiedReferrers.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Verified Referrers ({verifiedReferrers.length})
          </h2>
          <div className="space-y-3">
            {verifiedReferrers.map((referrer) => (
              <ReferrerCard key={referrer.id} referrer={referrer} />
            ))}
          </div>
        </section>
      )}

      {rejectedReferrers.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Rejected Applications ({rejectedReferrers.length})
          </h2>
          <div className="space-y-3">
            {rejectedReferrers.map((referrer) => (
              <ReferrerCard key={referrer.id} referrer={referrer} />
            ))}
          </div>
        </section>
      )}

      {referrers.length === 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <p className="text-slate-500">No referrer applications yet.</p>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-lg border ${
        highlight
          ? "bg-yellow-50 border-yellow-200"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
    </div>
  );
}

function ReferrerCard({
  referrer,
  showActions,
}: {
  referrer: any;
  showActions?: boolean;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-slate-900">{referrer.jobTitle}</h3>
            <span className="text-slate-400">@</span>
            <span className="text-slate-600">{referrer.company.name}</span>
          </div>
          <div className="text-sm text-slate-500 mt-1">
            {referrer.user.name || referrer.user.email}
          </div>
          {referrer.department && (
            <div className="text-sm text-slate-500">{referrer.department}</div>
          )}
          <div className="flex flex-wrap gap-1 mt-2">
            {referrer.targetSkills.slice(0, 5).map((skill: string) => (
              <span
                key={skill}
                className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded"
              >
                {skill}
              </span>
            ))}
            {referrer.targetSkills.length > 5 && (
              <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded">
                +{referrer.targetSkills.length - 5} more
              </span>
            )}
          </div>
          <div className="text-sm text-slate-500 mt-2">
            Experience: {referrer.minExperience}-{referrer.maxExperience} years
            {" • "}
            Limit: {referrer.monthlyLimit}/month
          </div>
          {referrer.linkedinUrl && (
            <a
              href={referrer.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline mt-1 inline-block"
            >
              LinkedIn Profile
            </a>
          )}
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={referrer.verificationStatus} />
          {referrer.isActive && (
            <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">
              Active
            </span>
          )}
        </div>
      </div>

      {showActions && (
        <div className="mt-4 pt-4 border-t border-slate-200 flex gap-2">
          <VerifyButton profileId={referrer.id} action="VERIFIED" />
          <VerifyButton profileId={referrer.id} action="REJECTED" />
        </div>
      )}

      {referrer.verificationNote && (
        <div className="mt-3 pt-3 border-t border-slate-200 text-sm text-slate-600">
          Note: {referrer.verificationNote}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    VERIFIED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return (
    <span className={`px-2 py-0.5 text-xs rounded ${styles[status]}`}>
      {status}
    </span>
  );
}

function VerifyButton({
  profileId,
  action,
}: {
  profileId: string;
  action: "VERIFIED" | "REJECTED";
}) {
  const isVerify = action === "VERIFIED";

  return (
    <form
      action={async () => {
        "use server";
        const { verifyReferrer } =
          await import("@/modules/referrer/referrer.service");
        await verifyReferrer(profileId, { status: action });
      }}
    >
      <button
        type="submit"
        className={`px-4 py-2 text-sm font-medium rounded-md ${
          isVerify
            ? "bg-green-600 text-white hover:bg-green-700"
            : "bg-red-100 text-red-700 hover:bg-red-200"
        } transition-colors`}
      >
        {isVerify ? "Approve" : "Reject"}
      </button>
    </form>
  );
}
