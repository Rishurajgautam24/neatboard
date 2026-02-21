import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/actions/auth.actions";
import { verifyReferrer } from "@/modules/referrer/referrer.service";

interface RouteParams {
  params: Promise<{ profileId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth();

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { neatboardRole: true },
    });

    if (!dbUser || dbUser.neatboardRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { profileId } = await params;
    const body = await request.json();
    const { status, note } = body;

    if (!status || !["VERIFIED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be VERIFIED or REJECTED" },
        { status: 400 },
      );
    }

    const profile = await verifyReferrer(profileId, { status, note });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error verifying referrer:", error);
    return NextResponse.json(
      { error: "Failed to verify referrer" },
      { status: 500 },
    );
  }
}
