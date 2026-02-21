import { NextRequest, NextResponse } from "next/server";
import {
  updateApplication,
  deleteApplication,
} from "@/modules/application/application.service";
import { getCurrentUser } from "@/actions/auth.actions";
import { updateApplicationSchema } from "@/modules/application/application.schema";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { appId } = await params;
    const body = await request.json();
    const data = updateApplicationSchema.parse(body);

    const application = await updateApplication(user.id, appId, {
      stage: data.stage as any,
      notes: data.notes,
      followUpDate: data.followUpDate,
      resumeVersionId: data.resumeVersionId,
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error updating application:", error);
    return NextResponse.json(
      { error: "Failed to update application" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { appId } = await params;
    await deleteApplication(user.id, appId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting application:", error);
    return NextResponse.json(
      { error: "Failed to delete application" },
      { status: 500 },
    );
  }
}
