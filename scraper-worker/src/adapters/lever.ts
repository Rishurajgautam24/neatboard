import type { AtsAdapter, RawJob, ScrapeResult } from "../types.js";
import {
  detectLocationType,
  detectEmploymentType,
  detectExperienceLevel,
  cleanHtml,
  normalizeLocation,
} from "../utils/normalize.js";

const TIMEOUT_MS = parseInt(process.env.SCRAPE_TIMEOUT_MS || "30000", 10);

interface LeverJob {
  id: string;
  text: string;
  categories: {
    location?: string;
    department?: string;
    commitment?: string;
    level?: string;
    team?: string;
  };
  description: string;
  descriptionPlain?: string;
  createdAt: number;
  hostedUrl: string;
}

interface LeverResponse {
  posts: LeverJob[];
}

export class LeverAdapter implements AtsAdapter {
  async fetchJobs(companySlug: string): Promise<ScrapeResult> {
    const jobs: RawJob[] = [];
    const externalIds: string[] = [];
    const errors: string[] = [];

    try {
      const url = `https://api.lever.co/v0/postings/${companySlug}?mode=json`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: LeverResponse = await response.json();

      for (const job of data.posts || []) {
        try {
          const externalId = job.id;
          const title = job.text;
          const rawLocation = job.categories?.location || null;
          const description = cleanHtml(
            job.descriptionPlain || job.description,
          );
          const department =
            job.categories?.department || job.categories?.team || null;

          let employmentType = detectEmploymentType(title, description);
          if (!employmentType && job.categories?.commitment) {
            const commitment = job.categories.commitment.toLowerCase();
            if (commitment.includes("full")) employmentType = "FULL_TIME";
            else if (commitment.includes("part")) employmentType = "PART_TIME";
            else if (commitment.includes("contract"))
              employmentType = "CONTRACT";
            else if (commitment.includes("intern"))
              employmentType = "INTERNSHIP";
          }

          const normalizedJob: RawJob = {
            externalId,
            title,
            location: normalizeLocation(rawLocation),
            locationType: detectLocationType(rawLocation),
            employmentType,
            experienceLevel:
              detectExperienceLevel(title) ||
              (job.categories?.level
                ? this.parseLevel(job.categories.level)
                : null),
            department,
            description,
            requirements: null,
            applicationUrl: job.hostedUrl,
            postedDate: job.createdAt ? new Date(job.createdAt) : null,
          };

          jobs.push(normalizedJob);
          externalIds.push(externalId);
        } catch (err) {
          errors.push(
            `Failed to parse job ${job.id}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }

      console.log(`[Lever] ${companySlug}: fetched ${jobs.length} jobs`);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      errors.push(`Failed to fetch from Lever ${companySlug}: ${errorMsg}`);
      console.error(`[Lever] ${companySlug}: ${errorMsg}`);
    }

    return { jobs, externalIds, errors };
  }

  private parseLevel(
    level: string,
  ): "ENTRY" | "MID" | "SENIOR" | "LEAD" | "EXECUTIVE" | null {
    const lower = level.toLowerCase();
    if (
      lower.includes("entry") ||
      lower.includes("junior") ||
      lower.includes("associate")
    ) {
      return "ENTRY";
    }
    if (lower.includes("senior") || lower.includes("sr")) {
      return "SENIOR";
    }
    if (
      lower.includes("lead") ||
      lower.includes("principal") ||
      lower.includes("staff")
    ) {
      return "LEAD";
    }
    if (
      lower.includes("director") ||
      lower.includes("vp") ||
      lower.includes("executive")
    ) {
      return "EXECUTIVE";
    }
    if (lower.includes("mid") || lower.includes("intermediate")) {
      return "MID";
    }
    return null;
  }
}
