import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import { createReferrerProfile } from "@/modules/referrer/referrer.service";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      companyId,
      jobTitle,
      department,
      linkedinUrl,
      targetSkills,
      minExperience,
      maxExperience,
      monthlyLimit,
      notes,
    } = body;

    if (!companyId || !jobTitle) {
      return NextResponse.json(
        { error: "Company and job title are required" },
        { status: 400 },
      );
    }

    if (!targetSkills || targetSkills.length === 0) {
      return NextResponse.json(
        { error: "At least one target skill is required" },
        { status: 400 },
      );
    }

    const profile = await createReferrerProfile(user.id, {
      companyId,
      jobTitle,
      department,
      linkedinUrl,
      targetSkills,
      minExperience,
      maxExperience,
      monthlyLimit,
      notes,
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error creating referrer profile:", error);
    if (
      error instanceof Error &&
      error.message === "Referrer profile already exists"
    ) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Failed to create profile" },
      { status: 500 },
    );
  }
}
