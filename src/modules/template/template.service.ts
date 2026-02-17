import { prisma } from "@/lib/db";

export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  layoutConfig: {
    columns: number;
    headerStyle: string;
    sectionDivider: string;
    bulletStyle: string;
    dateAlignment: string;
    showIcons: boolean;
    accentPosition: string;
  };
  isDefault: boolean;
}

export async function getAllTemplates(): Promise<Template[]> {
  const templates = await prisma.template.findMany({
    orderBy: { name: "asc" },
  });

  return templates.map((t) => ({
    ...t,
    layoutConfig: t.layoutConfig as Template["layoutConfig"],
  }));
}

export async function getTemplateBySlug(slug: string): Promise<Template | null> {
  const template = await prisma.template.findUnique({
    where: { slug },
  });

  if (!template) return null;

  return {
    ...template,
    layoutConfig: template.layoutConfig as Template["layoutConfig"],
  };
}
