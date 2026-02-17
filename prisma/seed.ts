import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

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
      accentPosition: "none"
    }
  },
  {
    name: "Modern Two-Column",
    slug: "modern-two-col",
    description: "Contemporary split layout with sidebar for skills and education",
    isDefault: false,
    layoutConfig: {
      columns: 2,
      headerStyle: "centered",
      sectionDivider: "space",
      bulletStyle: "dash",
      dateAlignment: "inline",
      showIcons: true,
      accentPosition: "sidebar"
    }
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
      accentPosition: "header"
    }
  }
];

async function main() {
  console.log('Seeding templates...');
  
  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: {},
      create: template,
    });
  }
  
  console.log('Seeded 3 templates');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
