import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import {
  getCandidateProfile,
  createOrUpdateCandidateProfile,
} from "@/modules/candidate/candidate.service";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await getCandidateProfile(user.id);

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error fetching candidate profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      targetCompanies,
      targetRoles,
      skills,
      yearsExperience,
      location,
      resumeUrl,
      notifyMatches,
      notifyFrequency,
    } = body;

    if (!skills || skills.length === 0) {
      return NextResponse.json(
        { error: "At least one skill is required" },
        { status: 400 },
      );
    }

    const profile = await createOrUpdateCandidateProfile(user.id, {
      targetCompanies,
      targetRoles,
      skills,
      yearsExperience,
      location,
      resumeUrl,
      notifyMatches,
      notifyFrequency,
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error creating candidate profile:", error);
    return NextResponse.json(
      { error: "Failed to create profile" },
      { status: 500 },
    );
  }
}
