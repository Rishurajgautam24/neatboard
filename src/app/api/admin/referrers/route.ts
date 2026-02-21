import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/actions/auth.actions";
import {
  getAllReferrers,
  getReferrerStats,
} from "@/modules/referrer/referrer.service";

export async function GET() {
  try {
    const user = await requireAuth();

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { neatboardRole: true },
    });

    if (!dbUser || dbUser.neatboardRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [referrers, stats] = await Promise.all([
      getAllReferrers(),
      getReferrerStats(),
    ]);

    return NextResponse.json({ referrers, stats });
  } catch (error) {
    console.error("Error fetching referrers:", error);
    return NextResponse.json(
      { error: "Failed to fetch referrers" },
      { status: 500 },
    );
  }
}
