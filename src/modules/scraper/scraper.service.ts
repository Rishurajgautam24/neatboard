import { prisma } from "@/lib/db";
import crypto from "crypto";

type LocationType = "REMOTE" | "HYBRID" | "ONSITE";
type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "FREELANCE";
type ExperienceLevel = "ENTRY" | "MID" | "SENIOR" | "LEAD" | "EXECUTIVE";

interface RawJob {
  externalId: string;
  title: string;
  location: string | null;
  locationType: LocationType | null;
  employmentType: EmploymentType | null;
  experienceLevel: ExperienceLevel | null;
  department: string | null;
  description: string | null;
  requirements: string | null;
  applicationUrl: string;
  postedDate: Date | null;
}

interface Company {
  id: string;
  name: string;
  slug: string;
  atsType: string;
  atsIdentifier: string | null;
}

interface ScrapeResult {
  jobs: RawJob[];
  externalIds: string[];
  errors: string[];
}

function generateJobHash(
  title: string,
  companyId: string,
  location: string | null,
): string {
  const normalizedTitle = title.toLowerCase().trim();
  const normalizedLocation = (location || "unknown").toLowerCase().trim();
  const input = `${normalizedTitle}:${companyId}:${normalizedLocation}`;
  return crypto.createHash("sha256").update(input).digest("hex");
}

const remoteKeywords = [
  "remote",
  "work from home",
  "wfh",
  "anywhere",
  "distributed",
  "virtual",
];
const hybridKeywords = ["hybrid", "partially remote", "flexible location"];

function detectLocationType(location: string | null): LocationType | null {
  if (!location) return null;
  const lower = location.toLowerCase();
  if (remoteKeywords.some((k) => lower.includes(k))) return "REMOTE";
  if (hybridKeywords.some((k) => lower.includes(k))) return "HYBRID";
  return null;
}

function detectEmploymentType(
  title: string,
  description: string | null,
): EmploymentType | null {
  const text = `${title} ${description || ""}`.toLowerCase();
  if (text.includes("intern") || text.includes("internship"))
    return "INTERNSHIP";
  if (text.includes("contract") || text.includes("contractor"))
    return "CONTRACT";
  if (text.includes("part-time") || text.includes("part time"))
    return "PART_TIME";
  if (text.includes("freelance")) return "FREELANCE";
  return "FULL_TIME";
}

function detectExperienceLevel(title: string): ExperienceLevel | null {
  const lower = title.toLowerCase();
  if (
    lower.includes("director") ||
    lower.includes("vp") ||
    lower.includes("chief")
  )
    return "EXECUTIVE";
  if (
    lower.includes("lead") ||
    lower.includes("principal") ||
    lower.includes("staff")
  )
    return "LEAD";
  if (lower.includes("senior") || lower.includes("sr.")) return "SENIOR";
  if (
    lower.includes("junior") ||
    lower.includes("entry") ||
    lower.includes("associate")
  )
    return "ENTRY";
  return null;
}

function cleanHtml(html: string | null): string {
  if (!html) return "";
  // Keep HTML structure but decode entities and clean up
  return html
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchGreenhouseJobs(boardToken: string): Promise<ScrapeResult> {
  const jobs: RawJob[] = [];
  const externalIds: string[] = [];
  const errors: string[] = [];

  try {
    const response = await fetch(
      `https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs?content=true`,
      { headers: { Accept: "application/json" } },
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();

    for (const job of data.jobs || []) {
      const description = cleanHtml(job.content);
      const rawLocation = job.location?.name || null;

      jobs.push({
        externalId: String(job.id),
        title: job.title,
        location: rawLocation?.replace(/remote\s*[-|]\s*/i, "").trim() || null,
        locationType: detectLocationType(rawLocation),
        employmentType: detectEmploymentType(job.title, description),
        experienceLevel: detectExperienceLevel(job.title),
        department: job.departments?.[0]?.name || null,
        description,
        requirements: null,
        applicationUrl: job.absolute_url,
        postedDate: job.updated_at ? new Date(job.updated_at) : null,
      });
      externalIds.push(String(job.id));
    }

    console.log(`[Greenhouse] ${boardToken}: fetched ${jobs.length} jobs`);
  } catch (err) {
    errors.push(
      `Greenhouse ${boardToken}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  return { jobs, externalIds, errors };
}

async function fetchLeverJobs(companySlug: string): Promise<ScrapeResult> {
  const jobs: RawJob[] = [];
  const externalIds: string[] = [];
  const errors: string[] = [];

  try {
    const response = await fetch(
      `https://api.lever.co/v0/postings/${companySlug}?mode=json`,
      { headers: { Accept: "application/json" } },
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();

    for (const job of data.posts || []) {
      const description = cleanHtml(job.descriptionPlain || job.description);

      jobs.push({
        externalId: job.id,
        title: job.text,
        location: job.categories?.location || null,
        locationType: detectLocationType(job.categories?.location || null),
        employmentType: detectEmploymentType(job.text, description),
        experienceLevel: detectExperienceLevel(job.text),
        department: job.categories?.department || null,
        description,
        requirements: null,
        applicationUrl: job.hostedUrl,
        postedDate: job.createdAt ? new Date(job.createdAt) : null,
      });
      externalIds.push(job.id);
    }

    console.log(`[Lever] ${companySlug}: fetched ${jobs.length} jobs`);
  } catch (err) {
    errors.push(
      `Lever ${companySlug}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  return { jobs, externalIds, errors };
}

async function upsertJobs(
  jobs: RawJob[],
  companyId: string,
): Promise<{ inserted: number; updated: number }> {
  let inserted = 0;
  let updated = 0;

  for (const job of jobs) {
    const hash = generateJobHash(job.title, companyId, job.location);

    const result = await prisma.job.upsert({
      where: { hash },
      create: {
        companyId,
        externalId: job.externalId,
        title: job.title,
        location: job.location,
        locationType: job.locationType,
        employmentType: job.employmentType,
        experienceLevel: job.experienceLevel,
        department: job.department,
        description: job.description,
        requirements: job.requirements,
        applicationUrl: job.applicationUrl,
        postedDate: job.postedDate,
        hash,
        isActive: true,
      },
      update: {
        title: job.title,
        location: job.location,
        locationType: job.locationType,
        employmentType: job.employmentType,
        experienceLevel: job.experienceLevel,
        department: job.department,
        description: job.description,
        applicationUrl: job.applicationUrl,
        postedDate: job.postedDate,
        isActive: true,
        scrapedAt: new Date(),
      },
    });

    if (result.createdAt.getTime() === result.updatedAt.getTime()) {
      inserted++;
    } else {
      updated++;
    }
  }

  return { inserted, updated };
}

async function markJobsInactive(
  companyId: string,
  activeExternalIds: string[],
): Promise<number> {
  const result = await prisma.job.updateMany({
    where: {
      companyId,
      externalId: { notIn: activeExternalIds },
      isActive: true,
    },
    data: { isActive: false },
  });

  return result.count;
}

export async function scrapeCompany(
  company: Company,
  triggeredBy: string = "api",
): Promise<{
  success: boolean;
  jobsFetched: number;
  jobsInserted: number;
  jobsUpdated: number;
  jobsDeactivated: number;
  errors: string[];
}> {
  const log = await prisma.scrapeLog.create({
    data: { companyId: company.id, triggeredBy, status: "RUNNING" },
  });

  try {
    let result: ScrapeResult;

    if (company.atsType === "GREENHOUSE") {
      result = await fetchGreenhouseJobs(company.atsIdentifier!);
    } else if (company.atsType === "LEVER") {
      result = await fetchLeverJobs(company.atsIdentifier!);
    } else {
      throw new Error(`Unsupported ATS type: ${company.atsType}`);
    }

    const { inserted, updated } = await upsertJobs(result.jobs, company.id);
    const deactivated = await markJobsInactive(company.id, result.externalIds);

    const status =
      result.errors.length > 0 && result.jobs.length === 0
        ? "FAILED"
        : result.errors.length > 0
          ? "PARTIAL"
          : "SUCCESS";

    await prisma.scrapeLog.update({
      where: { id: log.id },
      data: {
        status,
        jobsFetched: result.jobs.length,
        jobsInserted: inserted,
        jobsUpdated: updated,
        jobsDeactivated: deactivated,
        errorMessage:
          result.errors.length > 0 ? result.errors.join("\n") : null,
        completedAt: new Date(),
      },
    });

    return {
      success: status !== "FAILED",
      jobsFetched: result.jobs.length,
      jobsInserted: inserted,
      jobsUpdated: updated,
      jobsDeactivated: deactivated,
      errors: result.errors,
    };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);

    await prisma.scrapeLog.update({
      where: { id: log.id },
      data: {
        status: "FAILED",
        errorMessage: errorMsg,
        completedAt: new Date(),
      },
    });

    return {
      success: false,
      jobsFetched: 0,
      jobsInserted: 0,
      jobsUpdated: 0,
      jobsDeactivated: 0,
      errors: [errorMsg],
    };
  }
}

export async function scrapeAllCompanies(
  triggeredBy: string = "api",
): Promise<void> {
  const companies = await prisma.company.findMany({
    where: { isActive: true },
  });

  console.log(`[Scraper] Starting scrape for ${companies.length} companies`);

  for (const company of companies) {
    await scrapeCompany(company, triggeredBy);
  }

  console.log("[Scraper] Completed");
}
