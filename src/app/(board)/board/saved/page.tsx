import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/actions/auth.actions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { MapPin, Clock, Briefcase, Building2 } from "lucide-react";

export default async function SavedJobsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/board/saved");
  }

  const savedJobs = await prisma.savedJob.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      job: {
        include: {
          company: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">SAVED JOBS</span>
          <div className="flex-1 h-px bg-ash" />
          <span className="text-xs font-mono text-graphite">
            {savedJobs.length}
          </span>
        </div>
        <p className="text-graphite">Jobs you&apos;ve bookmarked for later</p>
      </div>

      {/* ── Job List ── */}
      {savedJobs.length === 0 ? (
        <div className="border border-ash bg-white p-8 sm:p-12 text-center">
          <p className="text-graphite">No saved jobs yet.</p>
          <p className="text-graphite/60 text-sm mt-1">
            Browse jobs and click the bookmark icon to save them here.
          </p>
          <Link
            href="/board/jobs"
            className="inline-flex items-center justify-center mt-6 px-5 py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
          >
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {savedJobs.map((savedJob) => {
            const job = savedJob.job;
            const locationDisplay = [
              job.location,
              job.locationType === "REMOTE"
                ? "Remote"
                : job.locationType === "HYBRID"
                  ? "Hybrid"
                  : null,
            ]
              .filter(Boolean)
              .join(" · ");

            const postedDate = job.postedDate
              ? new Date(job.postedDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : null;

            return (
              <Link
                key={savedJob.id}
                href={`/board/jobs/${job.id}`}
                className="block card-accent bg-white border border-ash p-4 sm:p-6 hover:border-graphite/30 hover:shadow-lg transition-all group cursor-pointer"
              >
                <div className="flex gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-base sm:text-lg font-bold text-ink group-hover:text-signal transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Building2 size={14} className="text-graphite/50" />
                      <span className="text-sm text-graphite">
                        {job.company.name}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 sm:mt-4 text-xs sm:text-sm text-graphite">
                      {locationDisplay && (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-graphite/50" />
                          <span>{locationDisplay}</span>
                        </div>
                      )}
                      {job.employmentType && (
                        <div className="flex items-center gap-1.5">
                          <Briefcase size={14} className="text-graphite/50" />
                          <span>
                            {formatEmploymentType(job.employmentType)}
                          </span>
                        </div>
                      )}
                      {postedDate && (
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className="text-graphite/50" />
                          <span>{postedDate}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 sm:mt-4 text-[10px] sm:text-xs text-graphite/50 font-mono uppercase tracking-widest">
                      Saved {new Date(savedJob.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatEmploymentType(type: string): string {
  const map: Record<string, string> = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    CONTRACT: "Contract",
    INTERNSHIP: "Internship",
    FREELANCE: "Freelance",
  };
  return map[type] || type;
}
