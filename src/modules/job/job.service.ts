import { prisma } from "@/lib/db";
import type {
  JobCard,
  JobDetail,
  JobFilters,
  NormalizedJob,
  PaginatedJobs,
} from "./job.types";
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

export async function searchJobs(
  filters: JobFilters,
  userId?: string,
): Promise<PaginatedJobs> {
  const {
    q,
    location,
    locationType,
    employmentType,
    experienceLevel,
    companyId,
    postedAfter,
    page = 1,
    limit = 20,
  } = filters;

  const where: any = { isActive: true };

  if (location) {
    where.location = { contains: location, mode: "insensitive" };
  }
  if (locationType) {
    where.locationType = locationType;
  }
  if (employmentType) {
    where.employmentType = employmentType;
  }
  if (experienceLevel) {
    where.experienceLevel = experienceLevel;
  }
  if (companyId) {
    where.companyId = companyId;
  }
  if (postedAfter) {
    where.postedDate = { gte: new Date(postedAfter) };
  }

  let jobs: any[];
  let total: number;

  if (q) {
    const searchQuery = q.split(" ").join(" & ");
    const offset = (page - 1) * limit;

    const countResult = await prisma.$queryRaw<any[]>`
      SELECT COUNT(*) as count FROM jobs
      WHERE is_active = true
        AND search_vector @@ to_tsquery('english', ${searchQuery})
    `;
    total = Number(countResult[0]?.count || 0);

    jobs = await prisma.$queryRaw`
      SELECT j.id, j.title, j.location, j.location_type, j.employment_type, 
             j.experience_level, j.posted_date, j.company_id,
             c.id as "companyId", c.name as "companyName", c.slug as "companySlug", c.logo_url as "companyLogoUrl"
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.is_active = true
        AND j.search_vector @@ to_tsquery('english', ${searchQuery})
      ORDER BY ts_rank(j.search_vector, to_tsquery('english', ${searchQuery})) DESC,
               j.posted_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  } else {
    total = await prisma.job.count({ where });
    jobs = await prisma.job.findMany({
      where,
      orderBy: { postedDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        title: true,
        location: true,
        locationType: true,
        employmentType: true,
        experienceLevel: true,
        postedDate: true,
        company: {
          select: { id: true, name: true, slug: true, logoUrl: true },
        },
      },
    });
  }

  let savedJobIds: string[] = [];
  if (userId && jobs.length > 0) {
    const jobIds = jobs.map((j: any) => j.id);
    const savedJobs = await prisma.savedJob.findMany({
      where: { userId, jobId: { in: jobIds } },
      select: { jobId: true },
    });
    savedJobIds = savedJobs.map((s) => s.jobId);
  }

  const formattedJobs: JobCard[] = jobs.map((job: any) => ({
    id: job.id,
    title: job.title,
    location: job.location,
    locationType: job.locationType || job.location_type,
    employmentType: job.employmentType || job.employment_type,
    experienceLevel: job.experienceLevel || job.experience_level,
    postedDate: job.postedDate || job.posted_date,
    company: {
      id: job.company?.id || job.companyId,
      name: job.company?.name || job.companyName,
      slug: job.company?.slug || job.companySlug,
      logoUrl: job.company?.logoUrl || job.companyLogoUrl,
    },
    isSaved: savedJobIds.includes(job.id),
  }));

  return {
    jobs: formattedJobs,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getJob(
  jobId: string,
  userId?: string,
): Promise<JobDetail | null> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
          industry: true,
          careerPageUrl: true,
        },
      },
    },
  });

  if (!job || !job.isActive) {
    return null;
  }

  let isSaved = false;
  let isTracked = false;
  if (userId) {
    const savedJob = await prisma.savedJob.findUnique({
      where: { userId_jobId: { userId, jobId } },
    });
    isSaved = !!savedJob;

    const application = await prisma.application.findFirst({
      where: { userId, jobId },
    });
    isTracked = !!application;
  }

  return {
    id: job.id,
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
    scrapedAt: job.scrapedAt,
    isSaved,
    isTracked,
    company: job.company,
  };
}

export async function upsertJobs(
  jobs: NormalizedJob[],
  companyId: string,
): Promise<{ inserted: number; updated: number }> {
  let inserted = 0;
  let updated = 0;

  for (const job of jobs) {
    const hash = generateJobHash(job.title, companyId, job.location ?? null);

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

    if (result.createdAt === result.updatedAt) {
      inserted++;
    } else {
      updated++;
    }
  }

  return { inserted, updated };
}

export async function markJobsInactive(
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
