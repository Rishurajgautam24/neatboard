import { NextResponse } from "next/server";
import {
  getApplications,
  createApplication,
} from "@/modules/application/application.service";
import { getCurrentUser } from "@/actions/auth.actions";
import { createApplicationSchema } from "@/modules/application/application.schema";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await getApplications(user.id);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const data = createApplicationSchema.parse(body);

    const application = await createApplication(user.id, {
      jobId: data.jobId,
      resumeVersionId: data.resumeVersionId,
      manualTitle: data.manualTitle,
      manualCompany: data.manualCompany,
      manualUrl: data.manualUrl,
      appliedDate: data.appliedDate,
      notes: data.notes,
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error creating application:", error);
    if (
      error instanceof Error &&
      error.message === "Application already exists for this job"
    ) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 },
    );
  }
}
