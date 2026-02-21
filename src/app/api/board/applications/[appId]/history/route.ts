import { NextRequest, NextResponse } from "next/server";
import { getStageHistory } from "@/modules/application/application.service";
import { getCurrentUser } from "@/actions/auth.actions";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { appId } = await params;
    const history = await getStageHistory(user.id, appId);

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Error fetching stage history:", error);
    return NextResponse.json(
      { error: "Failed to fetch stage history" },
      { status: 500 },
    );
  }
}
