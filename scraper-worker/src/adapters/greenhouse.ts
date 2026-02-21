import type { AtsAdapter, RawJob, ScrapeResult } from "../types.js";
import {
  detectLocationType,
  detectEmploymentType,
  detectExperienceLevel,
  cleanHtml,
  normalizeLocation,
} from "../utils/normalize.js";

const TIMEOUT_MS = parseInt(process.env.SCRAPE_TIMEOUT_MS || "30000", 10);

interface GreenhouseJob {
  id: number;
  title: string;
  location: {
    name: string;
  };
  content: string;
  departments: Array<{ name: string }>;
  updated_at: string;
  absolute_url: string;
}

interface GreenhouseResponse {
  jobs: GreenhouseJob[];
}

export class GreenhouseAdapter implements AtsAdapter {
  async fetchJobs(boardToken: string): Promise<ScrapeResult> {
    const jobs: RawJob[] = [];
    const externalIds: string[] = [];
    const errors: string[] = [];

    try {
      const url = `https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs?content=true`;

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

      const data: GreenhouseResponse = await response.json();

      for (const job of data.jobs || []) {
        try {
          const externalId = String(job.id);
          const title = job.title;
          const rawLocation = job.location?.name || null;
          const description = cleanHtml(job.content);
          const department = job.departments?.[0]?.name || null;

          const normalizedJob: RawJob = {
            externalId,
            title,
            location: normalizeLocation(rawLocation),
            locationType: detectLocationType(rawLocation),
            employmentType: detectEmploymentType(title, description),
            experienceLevel: detectExperienceLevel(title),
            department,
            description,
            requirements: null,
            applicationUrl: job.absolute_url,
            postedDate: job.updated_at ? new Date(job.updated_at) : null,
          };

          jobs.push(normalizedJob);
          externalIds.push(externalId);
        } catch (err) {
          errors.push(
            `Failed to parse job ${job.id}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }

      console.log(`[Greenhouse] ${boardToken}: fetched ${jobs.length} jobs`);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      errors.push(`Failed to fetch from Greenhouse ${boardToken}: ${errorMsg}`);
      console.error(`[Greenhouse] ${boardToken}: ${errorMsg}`);
    }

    return { jobs, externalIds, errors };
  }
}
