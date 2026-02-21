import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import {
  getCandidateMatches,
  calculateAllMatches,
} from "@/modules/candidate/candidate.service";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const matches = await getCandidateMatches(user.id);

    return NextResponse.json({ matches });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const matches = await calculateAllMatches(user.id);

    return NextResponse.json({
      message: "Matches calculated",
      matches,
    });
  } catch (error) {
    console.error("Error calculating matches:", error);
    return NextResponse.json(
      { error: "Failed to calculate matches" },
      { status: 500 },
    );
  }
}
