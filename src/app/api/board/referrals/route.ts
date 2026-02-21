import { NextRequest, NextResponse } from "next/server";
import {
  getPublicReferrers,
  getUniqueSkills,
} from "@/modules/referrer/referrer.service";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get("companyId") || undefined;
    const skill = searchParams.get("skill") || undefined;
    const minExperience = searchParams.get("minExperience")
      ? parseInt(searchParams.get("minExperience")!)
      : undefined;
    const maxExperience = searchParams.get("maxExperience")
      ? parseInt(searchParams.get("maxExperience")!)
      : undefined;

    const [referrers, skills, companies] = await Promise.all([
      getPublicReferrers({
        companyId,
        skill,
        minExperience,
        maxExperience,
      }),
      getUniqueSkills(),
      prisma.company.findMany({
        where: {
          isActive: true,
          referrerProfiles: {
            some: {
              verificationStatus: "VERIFIED",
              isActive: true,
            },
          },
        },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ referrers, skills, companies });
  } catch (error) {
    console.error("Error fetching referrers:", error);
    return NextResponse.json(
      { error: "Failed to fetch referrers" },
      { status: 500 },
    );
  }
}
