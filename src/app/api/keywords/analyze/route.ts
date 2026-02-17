import { NextRequest, NextResponse } from "next/server";
import { analyzeKeywords } from "@/modules/keyword/keyword.service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobDescription, resumeText } = body;

    if (!jobDescription || !resumeText) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = analyzeKeywords(jobDescription, resumeText);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Keyword analysis error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to analyze keywords",
      },
      { status: 500 }
    );
  }
}
