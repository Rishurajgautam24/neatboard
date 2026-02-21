import { NextRequest, NextResponse } from "next/server";
import {
  calculateAllMatches,
  runMatchingEngine,
} from "@/modules/candidate/candidate.service";

export async function POST(request: NextRequest) {
  const internalSecret = request.headers.get("x-internal-secret");

  if (internalSecret !== process.env.INTERNAL_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const candidateId = body.candidateId;

    if (candidateId) {
      const matches = await calculateAllMatches(candidateId);
      return NextResponse.json({
        message: "Matches calculated for candidate",
        candidateId,
        matchesFound: matches.length,
      });
    }

    const result = await runMatchingEngine();

    return NextResponse.json({
      message: "Batch matching completed",
      ...result,
    });
  } catch (error) {
    console.error("[Match API] Error:", error);
    return NextResponse.json(
      { error: "Failed to calculate matches" },
      { status: 500 },
    );
  }
}
