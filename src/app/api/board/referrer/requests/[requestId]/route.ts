import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import { prisma } from "@/lib/db";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.referrerProfile.findFirst({
      where: { userId: user.id },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Referrer profile not found" },
        { status: 404 },
      );
    }

    const body = await request.json();
    const { requestId, action } = body;

    if (!requestId || !action) {
      return NextResponse.json(
        { error: "Request ID and action are required" },
        { status: 400 },
      );
    }

    const referralRequest = await prisma.referralRequest.findFirst({
      where: {
        id: requestId,
        referrerProfileId: profile.id,
      },
    });

    if (!referralRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (referralRequest.paymentStatus !== "COMPLETED") {
      return NextResponse.json(
        { error: "Cannot respond to request with incomplete payment" },
        { status: 400 },
      );
    }

    let newStatus: "ACCEPTED" | "DECLINED" | "REFERRED" | "COMPLETED";

    switch (action) {
      case "accept":
        newStatus = "ACCEPTED";
        break;
      case "decline":
        newStatus = "DECLINED";
        break;
      case "complete":
        newStatus = "COMPLETED";
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const updated = await prisma.referralRequest.update({
      where: { id: requestId },
      data: {
        status: newStatus,
        completedAt: newStatus === "COMPLETED" ? new Date() : null,
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error("Error updating request:", error);
    return NextResponse.json(
      { error: "Failed to update request" },
      { status: 500 },
    );
  }
}
