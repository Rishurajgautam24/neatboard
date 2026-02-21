import { prisma } from "@/lib/db";
import type { AllowedDomain, DomainCheckResult } from "./domain.types";

export async function isDomainAllowed(domain: string): Promise<boolean> {
  const result = await prisma.allowedDomain.findFirst({
    where: {
      domain: domain.toLowerCase(),
      isActive: true,
    },
  });
  return !!result;
}

export async function checkUserDomain(
  email: string,
): Promise<DomainCheckResult> {
  const domain = email.split("@")[1]?.toLowerCase() || null;

  if (!domain) {
    return { isAllowed: false, domain: null };
  }

  const isAllowed = await isDomainAllowed(domain);
  return { isAllowed, domain };
}

export async function addDomain(
  domain: string,
  label?: string,
): Promise<AllowedDomain> {
  return prisma.allowedDomain.create({
    data: {
      domain: domain.toLowerCase(),
      label,
      isActive: true,
    },
  });
}

export async function listDomains(): Promise<AllowedDomain[]> {
  return prisma.allowedDomain.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function removeDomain(domainId: string): Promise<void> {
  await prisma.allowedDomain.delete({
    where: { id: domainId },
  });
}

export async function toggleDomain(
  domainId: string,
  isActive: boolean,
): Promise<AllowedDomain> {
  return prisma.allowedDomain.update({
    where: { id: domainId },
    data: { isActive },
  });
}
