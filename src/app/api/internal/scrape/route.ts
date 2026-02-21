import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scrapeAllCompanies } from "@/modules/scraper/scraper.service";

export async function POST(request: NextRequest) {
  const internalSecret = request.headers.get("x-internal-secret");

  if (internalSecret !== process.env.INTERNAL_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const triggeredBy = body.triggeredBy || "api";

    const companies = await prisma.company.findMany({
      where: { isActive: true },
      select: { id: true },
    });

    console.log(
      `[Scrape API] Starting scrape for ${companies.length} companies`,
    );

    scrapeAllCompanies(triggeredBy).catch((err) => {
      console.error("[Scrape API] Background scrape failed:", err);
    });

    return NextResponse.json({
      message: "Scrape started",
      companyCount: companies.length,
    });
  } catch (error) {
    console.error("[Scrape API] Error:", error);
    return NextResponse.json(
      { error: "Failed to start scrape" },
      { status: 500 },
    );
  }
}
