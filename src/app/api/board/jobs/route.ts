import { NextRequest, NextResponse } from "next/server";
import { searchJobs } from "@/modules/job/job.service";
import { getCurrentUser } from "@/actions/auth.actions";
import { jobFiltersSchema } from "@/modules/job/job.schema";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filters = jobFiltersSchema.parse({
      q: searchParams.get("q") || undefined,
      location: searchParams.get("location") || undefined,
      locationType: searchParams.get("locationType") || undefined,
      employmentType: searchParams.get("employmentType") || undefined,
      experienceLevel: searchParams.get("experienceLevel") || undefined,
      companyId: searchParams.get("companyId") || undefined,
      postedAfter: searchParams.get("postedAfter") || undefined,
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "20",
    });

    const user = await getCurrentUser();
    const result = await searchJobs(
      {
        q: filters.q,
        location: filters.location,
        locationType: filters.locationType as any,
        employmentType: filters.employmentType as any,
        experienceLevel: filters.experienceLevel as any,
        companyId: filters.companyId,
        postedAfter: filters.postedAfter,
        page: filters.page,
        limit: filters.limit,
      },
      user?.id,
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 },
    );
  }
}
