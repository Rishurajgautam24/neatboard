import { prisma } from "@/lib/db";
import type { Company, CompanySummary } from "./company.types";

export async function getCompanies(): Promise<CompanySummary[]> {
  return prisma.company.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      industry: true,
    },
  });
}

export async function getActiveCompanies(): Promise<Company[]> {
  return prisma.company.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function getCompanyBySlug(slug: string): Promise<Company | null> {
  return prisma.company.findUnique({
    where: { slug },
  });
}

export async function getCompanyById(id: string): Promise<Company | null> {
  return prisma.company.findUnique({
    where: { id },
  });
}

export async function createCompany(data: {
  name: string;
  slug: string;
  careerPageUrl?: string | null;
  logoUrl?: string | null;
  industry?: string | null;
  tier?: "TIER1" | "STANDARD" | "STARTUP";
  atsType: "GREENHOUSE" | "LEVER" | "WORKDAY" | "TALEO" | "ASHBY" | "CUSTOM";
  atsIdentifier?: string | null;
}): Promise<Company> {
  return prisma.company.create({
    data: {
      name: data.name,
      slug: data.slug,
      careerPageUrl: data.careerPageUrl || null,
      logoUrl: data.logoUrl || null,
      industry: data.industry || null,
      tier: data.tier || "STANDARD",
      atsType: data.atsType,
      atsIdentifier: data.atsIdentifier || null,
      isActive: true,
    },
  });
}

export async function updateCompany(
  id: string,
  data: Partial<{
    name: string;
    careerPageUrl: string | null;
    logoUrl: string | null;
    industry: string | null;
    tier: "TIER1" | "STANDARD" | "STARTUP";
    atsType: "GREENHOUSE" | "LEVER" | "WORKDAY" | "TALEO" | "ASHBY" | "CUSTOM";
    atsIdentifier: string | null;
    isActive: boolean;
  }>,
): Promise<Company> {
  return prisma.company.update({
    where: { id },
    data,
  });
}

export async function getCompaniesWithJobCount(): Promise<
  (CompanySummary & { jobCount: number })[]
> {
  const companies = await prisma.company.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      industry: true,
      jobs: {
        where: { isActive: true },
        select: { id: true },
      },
    },
  });

  return companies.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    logoUrl: c.logoUrl,
    industry: c.industry,
    jobCount: c.jobs.length,
  }));
}
