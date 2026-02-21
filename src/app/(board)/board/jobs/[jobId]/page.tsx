import { getJob } from "@/modules/job/job.service";
import { getCurrentUser } from "@/actions/auth.actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Briefcase,
  Building2,
  ExternalLink,
} from "lucide-react";
import { SaveJobButton } from "@/components/board/jobs/SaveJobButton";
import { AddToTrackerButton } from "@/components/board/tracker/AddToTrackerButton";

interface JobDetailPageProps {
  params: Promise<{ jobId: string }>;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { jobId } = await params;
  const user = await getCurrentUser();
  const job = await getJob(jobId, user?.id);

  if (!job) {
    notFound();
  }

  const locationDisplay = [
    job.location,
    job.locationType === "REMOTE"
      ? "Remote"
      : job.locationType === "HYBRID"
        ? "Hybrid"
        : job.locationType === "ONSITE"
          ? "On-site"
          : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const postedDate = job.postedDate
    ? new Date(job.postedDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-8">
      {/* ── Back Link ── */}
      <Link
        href="/board/jobs"
        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-graphite hover:text-ink transition-colors"
      >
        <ArrowLeft size={14} />
        Back to jobs
      </Link>

      {/* ── Job Card ── */}
      <div className="card-accent bg-white border border-ash">
        {/* Header */}
        <div className="p-4 sm:p-8 border-b border-ash">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 lg:gap-6">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-ink">
                {job.title}
              </h1>
              <div className="flex items-center gap-2 mt-2 sm:mt-3">
                <Building2 size={16} className="text-graphite/50" />
                <Link
                  href={`/board/jobs?companyId=${job.company.id}`}
                  className="text-graphite hover:text-ink transition-colors"
                >
                  {job.company.name}
                </Link>
                {job.company.industry && (
                  <span className="text-graphite/50 text-sm">
                    · {job.company.industry}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <AddToTrackerButton
                jobId={job.id}
                initialTracked={job.isTracked || false}
              />
              <SaveJobButton
                jobId={job.id}
                initialSaved={job.isSaved || false}
              />
              <a
                href={job.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
              >
                Apply
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-4 sm:mt-6 text-sm text-graphite">
            {locationDisplay && (
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-graphite/50" />
                <span>{locationDisplay}</span>
              </div>
            )}
            {job.employmentType && (
              <div className="flex items-center gap-2">
                <Briefcase size={14} className="text-graphite/50" />
                <span>{formatEmploymentType(job.employmentType)}</span>
              </div>
            )}
            {job.experienceLevel && (
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-graphite/50" />
                <span>{formatExperienceLevel(job.experienceLevel)}</span>
              </div>
            )}
            {postedDate && (
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-graphite/50" />
                <span>Posted {postedDate}</span>
              </div>
            )}
          </div>

          {job.department && (
            <div className="mt-4 pt-4 border-t border-ash/50">
              <span className="text-xs font-mono uppercase tracking-widest text-graphite/50">
                Department
              </span>
              <p className="text-graphite mt-1">{job.department}</p>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="p-4 sm:p-8">
          {job.description ? (
            <div>
              <div className="flex items-center gap-4 mb-6">
                <span className="label-mono">About this role</span>
                <div className="flex-1 h-px bg-ash" />
              </div>
              <div
                className="prose prose-slate max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:text-ink prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-4 prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-3 prose-p:text-graphite prose-p:leading-relaxed prose-li:text-graphite prose-strong:text-ink prose-strong:font-semibold"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(job.description),
                }}
              />
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-graphite/60">No description available.</p>
              <a
                href={job.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal hover:underline mt-2 inline-block"
              >
                View full posting on company site
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Decode HTML entities and sanitize
function sanitizeHtml(html: string): string {
  // First decode HTML entities
  const decoded = html
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");

  // Then sanitize
  return (
    decoded
      // Remove script tags
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      // Remove style tags
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      // Remove iframe tags
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
      // Remove on* event handlers
      .replace(/\s*on\w+="[^"]*"/gi, "")
      .replace(/\s*on\w+='[^']*'/gi, "")
      // Remove javascript: URLs
      .replace(/javascript:/gi, "")
      // Remove data: URLs (except images)
      .replace(/data:(?!image\/)/gi, "blocked:")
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

function formatExperienceLevel(level: string): string {
  const map: Record<string, string> = {
    ENTRY: "Entry level",
    MID: "Mid level",
    SENIOR: "Senior level",
    LEAD: "Lead/Principal",
    EXECUTIVE: "Executive",
  };
  return map[level] || level;
}
