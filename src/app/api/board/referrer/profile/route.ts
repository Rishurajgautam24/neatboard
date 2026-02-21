import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import {
  getReferrerProfile,
  updateReferrerProfile,
} from "@/modules/referrer/referrer.service";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await getReferrerProfile(user.id);

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error fetching referrer profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      jobTitle,
      department,
      linkedinUrl,
      targetSkills,
      minExperience,
      maxExperience,
      monthlyLimit,
      notes,
    } = body;

    const profile = await updateReferrerProfile(user.id, {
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
    console.error("Error updating referrer profile:", error);
    if (
      error instanceof Error &&
      error.message === "Referrer profile not found"
    ) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
