import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { createAuditLog, AdminActions } from "@/lib/audit-log";

export async function GET() {
  try {
    await requireAdmin();

    const settings = await prisma.platformSettings.findUnique({
      where: { id: "default" },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();

    const body = await request.json();

    const existing = await prisma.platformSettings.findUnique({
      where: { id: "default" },
    });

    if (!existing) {
      await prisma.platformSettings.create({
        data: {
          id: "default",
          ...body,
        },
      });
    } else {
      await prisma.platformSettings.update({
        where: { id: "default" },
        data: body,
      });
    }

    await createAuditLog({
      adminId: admin.id,
      action: AdminActions.SETTINGS_UPDATED,
      targetType: "Settings",
      details: { updatedFields: Object.keys(body) },
      request,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 },
    );
  }
}
