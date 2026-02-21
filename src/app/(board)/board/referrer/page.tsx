import { getCurrentUser } from "@/actions/auth.actions";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { ReferrerProfileForm } from "@/components/board/referrer/ReferrerProfileForm";
import { getReferrerProfile } from "@/modules/referrer/referrer.service";
import { CheckCircle, Clock, XCircle } from "lucide-react";

export default async function ReferrerPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/board/referrer");
  }

  const [profile, companies] = await Promise.all([
    getReferrerProfile(user.id),
    prisma.company.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">BECOME A REFERRER</span>
          <div className="flex-1 h-px bg-ash" />
        </div>
        <p className="text-graphite">
          Help candidates get referred to your company and earn money for each
          successful referral.
        </p>
      </div>

      {profile ? (
        <ExistingProfileSection profile={profile} />
      ) : (
        <div className="bg-white border border-ash p-6">
          <h2 className="font-display text-lg font-bold text-ink mb-4">
            Register as a Referrer
          </h2>
          <ReferrerProfileForm
            profile={null}
            companies={companies}
            onSubmit={async (data) => {
              "use server";
              if (!data.companyId) {
                throw new Error("Company is required");
              }
              const { createReferrerProfile } =
                await import("@/modules/referrer/referrer.service");
              await createReferrerProfile(user.id, {
                companyId: data.companyId,
                jobTitle: data.jobTitle,
                department: data.department,
                linkedinUrl: data.linkedinUrl,
                targetSkills: data.targetSkills,
                minExperience: data.minExperience,
                maxExperience: data.maxExperience,
                monthlyLimit: data.monthlyLimit,
                notes: data.notes,
              });
            }}
          />
        </div>
      )}
    </div>
  );
}

function ExistingProfileSection({ profile }: { profile: any }) {
  const statusConfig = {
    PENDING: {
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      title: "Application Pending",
      description:
        "Your application is being reviewed. We'll notify you once it's approved.",
    },
    VERIFIED: {
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
      title: "Verified Referrer",
      description:
        "Your profile is verified and active. You can receive referral requests.",
    },
    REJECTED: {
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      title: "Application Rejected",
      description:
        profile.verificationNote || "Your application was not approved.",
    },
  };

  const config =
    statusConfig[profile.verificationStatus as keyof typeof statusConfig];
  const Icon = config.icon;

  return (
    <div className="space-y-6">
      <div className={`${config.bg} ${config.border} border p-4`}>
        <div className="flex items-center gap-3">
          <Icon className={config.color} size={24} />
          <div>
            <h3 className={`font-semibold ${config.color}`}>{config.title}</h3>
            <p className="text-sm text-graphite mt-0.5">{config.description}</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-ash p-6">
        <h2 className="font-display text-lg font-bold text-ink mb-4">
          Your Profile
        </h2>

        <div className="space-y-4">
          <div>
            <span className="label-mono">Company</span>
            <p className="text-ink font-medium">{profile.company.name}</p>
          </div>

          <div>
            <span className="label-mono">Job Title</span>
            <p className="text-ink font-medium">{profile.jobTitle}</p>
          </div>

          {profile.department && (
            <div>
              <span className="label-mono">Department</span>
              <p className="text-ink font-medium">{profile.department}</p>
            </div>
          )}

          <div>
            <span className="label-mono">Target Skills</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {profile.targetSkills.map((skill: string) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 text-xs font-mono bg-ash text-graphite"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <span className="label-mono">Min Experience</span>
              <p className="text-ink font-medium">
                {profile.minExperience} years
              </p>
            </div>
            <div>
              <span className="label-mono">Max Experience</span>
              <p className="text-ink font-medium">
                {profile.maxExperience} years
              </p>
            </div>
            <div>
              <span className="label-mono">Monthly Limit</span>
              <p className="text-ink font-medium">{profile.monthlyLimit}</p>
            </div>
          </div>

          {profile.notes && (
            <div>
              <span className="label-mono">Notes</span>
              <p className="text-graphite">{profile.notes}</p>
            </div>
          )}
        </div>
      </div>

      {profile.verificationStatus === "VERIFIED" && (
        <ToggleActiveButton
          profileId={profile.id}
          isActive={profile.isActive}
        />
      )}
    </div>
  );
}

function ToggleActiveButton({
  profileId,
  isActive,
}: {
  profileId: string;
  isActive: boolean;
}) {
  return (
    <form
      action={async () => {
        "use server";
        const { updateReferrerAvailability } =
          await import("@/modules/referrer/referrer.service");
        const { getCurrentUser } = await import("@/actions/auth.actions");
        const user = await getCurrentUser();
        if (user) {
          await updateReferrerAvailability(user.id, !isActive);
        }
      }}
    >
      <button
        type="submit"
        className={`w-full px-4 py-3 text-sm font-semibold transition-colors ${
          isActive
            ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
            : "bg-green-600 text-white hover:bg-green-700"
        }`}
      >
        {isActive ? "Deactivate Profile" : "Activate Profile"}
      </button>
      <p className="text-xs text-graphite/60 mt-2 text-center">
        {isActive
          ? "You will stop receiving new referral requests"
          : "You will start receiving referral requests"}
      </p>
    </form>
  );
}
