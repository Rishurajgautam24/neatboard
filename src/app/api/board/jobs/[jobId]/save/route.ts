import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/actions/auth.actions";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { jobId } = await params;

    const existingSave = await prisma.savedJob.findUnique({
      where: {
        userId_jobId: { userId: user.id, jobId },
      },
    });

    if (existingSave) {
      return NextResponse.json({ saved: true, id: existingSave.id });
    }

    const savedJob = await prisma.savedJob.create({
      data: { userId: user.id, jobId },
    });

    return NextResponse.json({ saved: true, id: savedJob.id });
  } catch (error) {
    console.error("Error saving job:", error);
    return NextResponse.json({ error: "Failed to save job" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { jobId } = await params;

    await prisma.savedJob.deleteMany({
      where: { userId: user.id, jobId },
    });

    return NextResponse.json({ saved: false });
  } catch (error) {
    console.error("Error unsaving job:", error);
    return NextResponse.json(
      { error: "Failed to unsave job" },
      { status: 500 },
    );
  }
}
