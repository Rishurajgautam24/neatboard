import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import { updateReferrerAvailability } from "@/modules/referrer/referrer.service";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { isActive } = body;

    if (typeof isActive !== "boolean") {
      return NextResponse.json(
        { error: "isActive must be a boolean" },
        { status: 400 },
      );
    }

    const profile = await updateReferrerAvailability(user.id, isActive);

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error updating availability:", error);
    if (error instanceof Error) {
      if (error.message === "Referrer profile not found") {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      if (
        error.message === "Only verified referrers can activate their profile"
      ) {
        return NextResponse.json({ error: error.message }, { status: 403 });
      }
    }
    return NextResponse.json(
      { error: "Failed to update availability" },
      { status: 500 },
    );
  }
}
