import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const templates = [
  {
    name: "ATS Single Column",
    slug: "ats-single",
    description: "Clean, single-column layout optimized for ATS parsing",
    isDefault: true,
    layoutConfig: {
      columns: 1,
      headerStyle: "left-aligned",
      sectionDivider: "line",
      bulletStyle: "disc",
      dateAlignment: "right",
      showIcons: false,
      accentPosition: "none",
    },
  },
  {
    name: "Modern Two-Column",
    slug: "modern-two-col",
    description:
      "Contemporary split layout with sidebar for skills and education",
    isDefault: false,
    layoutConfig: {
      columns: 2,
      headerStyle: "centered",
      sectionDivider: "space",
      bulletStyle: "dash",
      dateAlignment: "inline",
      showIcons: true,
      accentPosition: "sidebar",
    },
  },
  {
    name: "Compact Professional",
    slug: "compact-pro",
    description: "Space-efficient layout for experienced professionals",
    isDefault: false,
    layoutConfig: {
      columns: 1,
      headerStyle: "split",
      sectionDivider: "line",
      bulletStyle: "disc",
      dateAlignment: "right",
      showIcons: false,
      accentPosition: "header",
    },
  },
];

const allowedDomains = [
  { domain: "gmail.com", label: "Gmail (Testing)", isActive: true },
  { domain: "columbia.edu", label: "Columbia University", isActive: true },
  { domain: "stanford.edu", label: "Stanford University", isActive: true },
  { domain: "mit.edu", label: "MIT", isActive: true },
  { domain: "berkeley.edu", label: "UC Berkeley", isActive: true },
  { domain: "recurse.com", label: "Recurse Center", isActive: true },
];

const companies = [
  {
    name: "Stripe",
    slug: "stripe",
    careerPageUrl: "https://stripe.com/jobs",
    industry: "Financial Technology",
    tier: "TIER1",
    atsType: "GREENHOUSE",
    atsIdentifier: "stripe",
    isActive: true,
  },
  {
    name: "Airbnb",
    slug: "airbnb",
    careerPageUrl: "https://careers.airbnb.com",
    industry: "Travel & Hospitality",
    tier: "TIER1",
    atsType: "GREENHOUSE",
    atsIdentifier: "airbnb",
    isActive: true,
  },
  {
    name: "Notion",
    slug: "notion",
    careerPageUrl: "https://www.notion.so/careers",
    industry: "Productivity Software",
    tier: "TIER1",
    atsType: "LEVER",
    atsIdentifier: "notion",
    isActive: true,
  },
  {
    name: "Linear",
    slug: "linear",
    careerPageUrl: "https://linear.app/careers",
    industry: "Project Management Software",
    tier: "STANDARD",
    atsType: "LEVER",
    atsIdentifier: "linear",
    isActive: true,
  },
  {
    name: "Vercel",
    slug: "vercel",
    careerPageUrl: "https://vercel.com/careers",
    industry: "Developer Tools",
    tier: "TIER1",
    atsType: "GREENHOUSE",
    atsIdentifier: "vercel",
    isActive: true,
  },
  {
    name: "Figma",
    slug: "figma",
    careerPageUrl: "https://www.figma.com/careers",
    industry: "Design Software",
    tier: "TIER1",
    atsType: "GREENHOUSE",
    atsIdentifier: "figma",
    isActive: true,
  },
  {
    name: "Duolingo",
    slug: "duolingo",
    careerPageUrl: "https://careers.duolingo.com",
    industry: "Education Technology",
    tier: "TIER1",
    atsType: "GREENHOUSE",
    atsIdentifier: "duolingo",
    isActive: true,
  },
  {
    name: "Ramp",
    slug: "ramp",
    careerPageUrl: "https://ramp.com/careers",
    industry: "Financial Technology",
    tier: "TIER1",
    atsType: "LEVER",
    atsIdentifier: "ramp",
    isActive: true,
  },
  {
    name: "Mercury",
    slug: "mercury",
    careerPageUrl: "https://mercury.com/careers",
    industry: "Financial Technology",
    tier: "TIER1",
    atsType: "GREENHOUSE",
    atsIdentifier: "mercury",
    isActive: true,
  },
  {
    name: "Retool",
    slug: "retool",
    careerPageUrl: "https://retool.com/careers",
    industry: "Developer Tools",
    tier: "STANDARD",
    atsType: "GREENHOUSE",
    atsIdentifier: "retool",
    isActive: true,
  },
];

async function main() {
  console.log("Seeding templates...");

  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: {},
      create: template,
    });
  }

  console.log("Seeded 3 templates");

  console.log("Seeding allowed domains...");

  for (const domain of allowedDomains) {
    await prisma.allowedDomain.upsert({
      where: { domain: domain.domain },
      update: { label: domain.label, isActive: domain.isActive },
      create: domain,
    });
  }

  console.log(`Seeded ${allowedDomains.length} allowed domains`);

  console.log("Seeding companies...");

  for (const company of companies) {
    await prisma.company.upsert({
      where: { slug: company.slug },
      update: {
        name: company.name,
        careerPageUrl: company.careerPageUrl,
        industry: company.industry,
        tier: company.tier as any,
        atsType: company.atsType as any,
        atsIdentifier: company.atsIdentifier,
        isActive: company.isActive,
      },
      create: company as any,
    });
  }

  console.log(`Seeded ${companies.length} companies`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
