"use client";

import { JobCard } from "@/modules/job/job.types";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Briefcase,
  Building2,
  BookmarkPlus,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface JobListProps {
  initialJobs: JobCard[];
  initialTotal: number;
  initialPage: number;
  totalPages: number;
  filters: {
    q?: string;
    location?: string;
    page?: number;
  };
}

export function JobList({
  initialJobs,
  initialTotal,
  initialPage,
  totalPages,
  filters,
}: JobListProps) {
  const hasFilters = filters.q || filters.location;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── Count ── */}
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="label-mono text-[10px] sm:text-xs">
          {initialTotal.toLocaleString()} jobs
        </span>
        <div className="flex-1 h-px bg-ash" />
      </div>

      {/* ── Job Grid ── */}
      {initialJobs.length === 0 ? (
        <div className="border border-ash bg-white p-8 sm:p-16 text-center">
          {hasFilters ? (
            <>
              <Search size={32} className="mx-auto text-graphite/30 mb-4" />
              <p className="text-graphite font-display text-base sm:text-lg">
                No jobs found
              </p>
              <p className="text-graphite/60 text-sm mt-1">
                Try adjusting your search or filters.
              </p>
              <Link
                href="/board/jobs"
                className="inline-flex items-center justify-center mt-6 px-5 py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
              >
                Clear filters
              </Link>
            </>
          ) : (
            <>
              <p className="text-graphite">No jobs available.</p>
              <p className="text-graphite/60 text-sm mt-1">
                Check back soon for new opportunities.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          {initialJobs.map((job) => (
            <JobCardComponent key={job.id} job={job} />
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-1 sm:gap-2 pt-4 sm:pt-6">
          <Pagination page={initialPage} totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}

function JobCardComponent({ job }: { job: JobCard }) {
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
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <Link
      href={`/board/jobs/${job.id}`}
      className="block card-accent bg-white border border-ash p-4 sm:p-6 hover:border-graphite/30 hover:shadow-lg transition-all group cursor-pointer"
    >
      <div className="flex gap-3 sm:gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 sm:gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base sm:text-lg font-bold text-ink group-hover:text-signal transition-colors truncate">
                {job.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <Building2 size={12} className="text-graphite/50 shrink-0" />
                <span className="text-xs sm:text-sm text-graphite truncate">
                  {job.company.name}
                </span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="p-1.5 sm:p-2 text-graphite/40 hover:text-signal hover:bg-signal/5 rounded-lg transition-colors shrink-0"
              title="Save job"
            >
              <BookmarkPlus size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 mt-3 sm:mt-4 text-xs sm:text-sm text-graphite">
            {locationDisplay && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <MapPin size={12} className="text-graphite/50 shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-none">
                  {locationDisplay}
                </span>
              </div>
            )}
            {job.employmentType && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Briefcase size={12} className="text-graphite/50 shrink-0" />
                <span>{formatEmploymentType(job.employmentType)}</span>
              </div>
            )}
            {postedDate && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Clock size={12} className="text-graphite/50 shrink-0" />
                <span>{postedDate}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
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

function Pagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);

      if (page > 3) pages.push("...");

      const start = Math.max(2, page - 1);
      const end = Math.min(totalPages - 1, page + 1);

      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }

      if (page < totalPages - 2) pages.push("...");

      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto max-w-full">
      {/* Prev button */}
      {page > 1 && (
        <Link
          href={`?page=${page - 1}`}
          className="p-1.5 sm:p-2 text-graphite hover:bg-ash/50 rounded-lg transition-colors shrink-0"
        >
          <ChevronLeft size={16} />
        </Link>
      )}

      {getPageNumbers().map((pageNum, i) => {
        if (pageNum === "...") {
          return (
            <span
              key={`ellipsis-${i}`}
              className="px-1.5 sm:px-2 text-graphite/50 text-xs sm:text-sm"
            >
              ...
            </span>
          );
        }

        const num = pageNum as number;
        const isActive = num === page;

        return (
          <Link
            key={num}
            href={`?page=${num}`}
            className={`px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-xs font-mono rounded-lg transition-colors shrink-0 ${
              isActive ? "bg-ink text-white" : "text-graphite hover:bg-ash/50"
            }`}
          >
            {num}
          </Link>
        );
      })}

      {/* Next button */}
      {page < totalPages && (
        <Link
          href={`?page=${page + 1}`}
          className="p-1.5 sm:p-2 text-graphite hover:bg-ash/50 rounded-lg transition-colors shrink-0"
        >
          <ChevronRight size={16} />
        </Link>
      )}
    </div>
  );
}
