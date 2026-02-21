import { NextResponse } from "next/server";
import { getPublicReferrerById } from "@/modules/referrer/referrer.service";

interface RouteParams {
  params: Promise<{ referrerId: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { referrerId } = await params;

    const referrer = await getPublicReferrerById(referrerId);

    if (!referrer) {
      return NextResponse.json(
        { error: "Referrer not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ referrer });
  } catch (error) {
    console.error("Error fetching referrer:", error);
    return NextResponse.json(
      { error: "Failed to fetch referrer" },
      { status: 500 },
    );
  }
}
