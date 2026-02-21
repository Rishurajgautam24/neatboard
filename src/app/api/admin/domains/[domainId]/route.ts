import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ domainId: string }> },
) {
  try {
    await requireAdmin();
    const { domainId } = await params;
    const body = await request.json();
    const { isActive } = body;

    const domain = await prisma.allowedDomain.findUnique({
      where: { id: domainId },
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    const updated = await prisma.allowedDomain.update({
      where: { id: domainId },
      data: { isActive },
    });

    return NextResponse.json({ domain: updated });
  } catch (error) {
    console.error("Error updating domain:", error);
    return NextResponse.json(
      { error: "Failed to update domain" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ domainId: string }> },
) {
  try {
    await requireAdmin();
    const { domainId } = await params;

    const domain = await prisma.allowedDomain.findUnique({
      where: { id: domainId },
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    await prisma.allowedDomain.delete({
      where: { id: domainId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting domain:", error);
    return NextResponse.json(
      { error: "Failed to delete domain" },
      { status: 500 },
    );
  }
}
