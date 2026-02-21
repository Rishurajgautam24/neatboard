import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { createAuditLog, AdminActions } from "@/lib/audit-log";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ companyId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { companyId } = await params;
    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 },
      );
    }

    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    switch (action) {
      case "DEACTIVATE": {
        const updated = await prisma.company.update({
          where: { id: companyId },
          data: { isActive: false },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.COMPANY_DEACTIVATED,
          targetType: "Company",
          targetId: companyId,
          details: { name: company.name },
          request,
        });

        return NextResponse.json({ company: updated });
      }

      case "REACTIVATE": {
        const updated = await prisma.company.update({
          where: { id: companyId },
          data: { isActive: true },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.COMPANY_REACTIVATED,
          targetType: "Company",
          targetId: companyId,
          details: { name: company.name },
          request,
        });

        return NextResponse.json({ company: updated });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error updating company:", error);
    return NextResponse.json(
      { error: "Failed to update company" },
      { status: 500 },
    );
  }
}
