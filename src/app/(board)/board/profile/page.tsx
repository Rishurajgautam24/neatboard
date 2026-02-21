import { getCurrentUser } from "@/actions/auth.actions";
import { redirect } from "next/navigation";
import {
  getCandidateProfile,
  getCandidateMatches,
} from "@/modules/candidate/candidate.service";
import { CandidateProfileForm } from "@/components/board/referrer/CandidateProfileForm";
import { MatchResults } from "@/components/board/referrer/MatchResults";
import { EmptyState } from "@/components/ui/empty-state";
import { RefreshCw, Users } from "lucide-react";
import { revalidatePath } from "next/cache";
import type { NotificationFrequency } from "@/modules/candidate/candidate.types";

export default async function CandidateProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/board/profile");
  }

  const [profile, matches] = await Promise.all([
    getCandidateProfile(user.id),
    getCandidateMatches(user.id),
  ]);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">CANDIDATE PROFILE</span>
          <div className="flex-1 h-px bg-ash" />
        </div>
        <p className="text-graphite">
          Create your profile to get matched with referrers who can help you
          land your dream job.
        </p>
      </div>

      <div className="bg-white border border-ash p-6">
        <h2 className="font-display text-lg font-bold text-ink mb-4">
          {profile ? "Update Your Profile" : "Create Your Profile"}
        </h2>
        <CandidateProfileForm
          profile={profile}
          onSubmit={async (data) => {
            "use server";
            const { createOrUpdateCandidateProfile } =
              await import("@/modules/candidate/candidate.service");
            await createOrUpdateCandidateProfile(user.id, {
              ...data,
              notifyFrequency: data.notifyFrequency as
                | NotificationFrequency
                | undefined,
            });
            revalidatePath("/board/profile");
          }}
        />
      </div>

      {profile && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              Your Matches
            </h2>
            <form
              action={async () => {
                "use server";
                const { calculateAllMatches } =
                  await import("@/modules/candidate/candidate.service");
                await calculateAllMatches(user.id);
                revalidatePath("/board/profile");
              }}
            >
              <button
                type="submit"
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-graphite hover:text-ink transition-colors"
              >
                <RefreshCw size={14} />
                Refresh Matches
              </button>
            </form>
          </div>

          {matches.length > 0 ? (
            <MatchResults matches={matches} />
          ) : (
            <EmptyState
              icon={Users}
              title="No Matches Yet"
              description="Try updating your profile with more skills or target companies to get matched with referrers."
            />
          )}
        </div>
      )}
    </div>
  );
}
