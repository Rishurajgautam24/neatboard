import "dotenv/config";
import { scrapeAllCompanies } from "./scraper.js";
import { prisma } from "./db.js";

async function main() {
  console.log("=== NeatBoard Scraper Worker ===");
  console.log(`Started at: ${new Date().toISOString()}`);

  try {
    await scrapeAllCompanies("manual");

    const jobCount = await prisma.job.count({ where: { isActive: true } });
    console.log(`\nTotal active jobs in database: ${jobCount}`);
  } catch (err) {
    console.error("Scrape failed:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\nCompleted at: ${new Date().toISOString()}`);
}

main();
