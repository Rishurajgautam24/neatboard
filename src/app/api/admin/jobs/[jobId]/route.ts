import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { createAuditLog, AdminActions } from "@/lib/audit-log";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { jobId } = await params;

    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 },
      );
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { company: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    switch (action) {
      case "DEACTIVATE": {
        const updated = await prisma.job.update({
          where: { id: jobId },
          data: { isActive: false },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.JOB_DEACTIVATED,
          targetType: "Job",
          targetId: jobId,
          details: { title: job.title, company: job.company.name },
          request,
        });

        return NextResponse.json({ job: updated });
      }

      case "REACTIVATE": {
        const updated = await prisma.job.update({
          where: { id: jobId },
          data: { isActive: true },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.JOB_REACTIVATED,
          targetType: "Job",
          targetId: jobId,
          details: { title: job.title, company: job.company.name },
          request,
        });

        return NextResponse.json({ job: updated });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error updating job:", error);
    return NextResponse.json(
      { error: "Failed to update job" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { jobId } = await params;

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { company: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    await prisma.job.delete({
      where: { id: jobId },
    });

    await createAuditLog({
      adminId: admin.id,
      action: AdminActions.JOB_DELETED,
      targetType: "Job",
      targetId: jobId,
      details: { title: job.title, company: job.company.name },
      request,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting job:", error);
    return NextResponse.json(
      { error: "Failed to delete job" },
      { status: 500 },
    );
  }
}
