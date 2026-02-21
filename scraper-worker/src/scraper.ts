import { prisma } from "./db.js";
import type { Company, RawJob, ScrapeResult } from "./types.js";
import { GreenhouseAdapter, LeverAdapter } from "./adapters/index.js";
import crypto from "crypto";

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

function getAdapter(atsType: string) {
  switch (atsType) {
    case "GREENHOUSE":
      return new GreenhouseAdapter();
    case "LEVER":
      return new LeverAdapter();
    default:
      return null;
  }
}

async function upsertJobs(
  jobs: RawJob[],
  companyId: string,
): Promise<{ inserted: number; updated: number }> {
  let inserted = 0;
  let updated = 0;

  for (const job of jobs) {
    const hash = generateJobHash(job.title, companyId, job.location);

    try {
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
          requirements: job.requirements,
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
    } catch (err) {
      console.error(
        `Failed to upsert job ${job.externalId}: ${err instanceof Error ? err.message : String(err)}`,
      );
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
  triggeredBy: string = "manual",
): Promise<{
  success: boolean;
  jobsFetched: number;
  jobsInserted: number;
  jobsUpdated: number;
  jobsDeactivated: number;
  errors: string[];
}> {
  const log = await prisma.scrapeLog.create({
    data: {
      companyId: company.id,
      triggeredBy,
      status: "RUNNING",
    },
  });

  console.log(
    `\n[Scraper] Starting scrape for ${company.name} (${company.atsType})`,
  );

  try {
    const adapter = getAdapter(company.atsType);

    if (!adapter) {
      throw new Error(`Unsupported ATS type: ${company.atsType}`);
    }

    if (!company.atsIdentifier) {
      throw new Error(`No ATS identifier for company: ${company.name}`);
    }

    const result: ScrapeResult = await adapter.fetchJobs(company.atsIdentifier);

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

    console.log(
      `[Scraper] ${company.name}: ${result.jobs.length} fetched, ${inserted} inserted, ${updated} updated, ${deactivated} deactivated`,
    );

    if (result.errors.length > 0) {
      console.error(`[Scraper] ${company.name} errors:`, result.errors);
    }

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

    console.error(`[Scraper] ${company.name} FAILED:`, errorMsg);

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
  triggeredBy: string = "manual",
): Promise<void> {
  console.log("[Scraper] Starting scrape for all active companies...");

  const companies = await prisma.company.findMany({
    where: { isActive: true },
  });

  console.log(`[Scraper] Found ${companies.length} active companies`);

  for (const company of companies) {
    await scrapeCompany(company, triggeredBy);
  }

  console.log("[Scraper] Completed scraping all companies");
}
