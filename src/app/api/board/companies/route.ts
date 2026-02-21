import { NextResponse } from "next/server";
import { getCompaniesWithJobCount } from "@/modules/company/company.service";

export async function GET() {
  try {
    const companies = await getCompaniesWithJobCount();
    return NextResponse.json({ companies });
  } catch (error) {
    console.error("Error fetching companies:", error);
    return NextResponse.json(
      { error: "Failed to fetch companies" },
      { status: 500 },
    );
  }
}
