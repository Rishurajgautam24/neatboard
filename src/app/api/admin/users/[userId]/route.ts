import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { createAuditLog, AdminActions } from "@/lib/audit-log";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { userId } = await params;

    const body = await request.json();
    const { action, role } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    switch (action) {
      case "SUSPEND": {
        const updated = await prisma.user.update({
          where: { id: userId },
          data: {
            suspendedAt: new Date(),
            suspendedBy: admin.id,
          },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.USER_SUSPENDED,
          targetType: "User",
          targetId: userId,
          details: { email: user.email },
          request,
        });

        return NextResponse.json({ user: updated });
      }

      case "UNSUSPEND": {
        const updated = await prisma.user.update({
          where: { id: userId },
          data: {
            suspendedAt: null,
            suspendedBy: null,
          },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.USER_UNSUSPENDED,
          targetType: "User",
          targetId: userId,
          details: { email: user.email },
          request,
        });

        return NextResponse.json({ user: updated });
      }

      case "CHANGE_ROLE": {
        if (
          !role ||
          !["CANDIDATE", "REFERRER", "BOTH", "ADMIN"].includes(role)
        ) {
          return NextResponse.json({ error: "Invalid role" }, { status: 400 });
        }

        const updated = await prisma.user.update({
          where: { id: userId },
          data: { neatboardRole: role as any },
        });

        await createAuditLog({
          adminId: admin.id,
          action: AdminActions.USER_ROLE_CHANGED,
          targetType: "User",
          targetId: userId,
          details: {
            oldRole: user.neatboardRole,
            newRole: role,
            email: user.email,
          },
          request,
        });

        return NextResponse.json({ user: updated });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { userId } = await params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Soft delete - just mark as suspended and anonymize
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        email: `deleted_${userId}@example.com`,
        name: "Deleted User",
        image: null,
        suspendedAt: new Date(),
        suspendedBy: admin.id,
      },
    });

    await createAuditLog({
      adminId: admin.id,
      action: AdminActions.USER_DELETED,
      targetType: "User",
      targetId: userId,
      details: { originalEmail: user.email },
      request,
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 },
    );
  }
}
