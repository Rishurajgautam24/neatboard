import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/modules/auth/auth.config";
import { generateResumeHTML } from "@/modules/export/export.service";
import type { ResumeContent } from "@/types/resume";

interface PreviewRequest {
  content: ResumeContent;
  templateId: string;
  highlightKeywords?: string[];
  showHighlights?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = (await request.json()) as PreviewRequest;
    const {
      content,
      templateId,
      highlightKeywords = [],
      showHighlights = false,
    } = body;

    if (!content || !templateId) {
      return NextResponse.json(
        { success: false, error: "Missing content or templateId" },
        { status: 400 },
      );
    }

    const html = generateResumeHTML(content, templateId, {
      highlightKeywords,
      showHighlights,
    });

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  } catch (error) {
    console.error("Preview HTML error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate preview" },
      { status: 500 },
    );
  }
}
