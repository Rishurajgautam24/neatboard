import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/actions/auth.actions";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const savedJobs = await prisma.savedJob.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        job: {
          include: {
            company: {
              select: { id: true, name: true, slug: true, logoUrl: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      jobs: savedJobs.map((sj) => ({
        id: sj.job.id,
        title: sj.job.title,
        location: sj.job.location,
        locationType: sj.job.locationType,
        employmentType: sj.job.employmentType,
        experienceLevel: sj.job.experienceLevel,
        postedDate: sj.job.postedDate,
        savedAt: sj.createdAt,
        company: sj.job.company,
      })),
    });
  } catch (error) {
    console.error("Error fetching saved jobs:", error);
    return NextResponse.json(
      { error: "Failed to fetch saved jobs" },
      { status: 500 },
    );
  }
}
