import { searchJobs } from "@/modules/job/job.service";
import { getCompanies } from "@/modules/company/company.service";
import { getCurrentUser } from "@/actions/auth.actions";
import { JobList } from "@/components/board/jobs/JobList";
import { JobFiltersWrapper } from "@/components/board/filters/JobFiltersWrapper";

export const revalidate = 1800;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const companies = await getCompanies();

  const filters = {
    q: typeof params.q === "string" ? params.q : undefined,
    location: typeof params.location === "string" ? params.location : undefined,
    locationType:
      typeof params.locationType === "string"
        ? (params.locationType as any)
        : undefined,
    employmentType:
      typeof params.employmentType === "string"
        ? (params.employmentType as any)
        : undefined,
    experienceLevel:
      typeof params.experienceLevel === "string"
        ? (params.experienceLevel as any)
        : undefined,
    companyId:
      typeof params.companyId === "string" ? params.companyId : undefined,
    page: typeof params.page === "string" ? parseInt(params.page) : 1,
    limit: 20,
  };

  const { jobs, total, totalPages } = await searchJobs(filters, user?.id);

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">JOB DISCOVERY</span>
          <div className="flex-1 h-px bg-ash" />
        </div>
        <p className="text-graphite">
          Curated jobs from top companies, sourced directly from ATS
        </p>
      </div>

      {/* ── Filters ── */}
      <JobFiltersWrapper companies={companies} />

      {/* ── Job List ── */}
      <JobList
        initialJobs={jobs}
        initialTotal={total}
        initialPage={filters.page}
        totalPages={totalPages}
        filters={filters}
      />
    </div>
  );
}
