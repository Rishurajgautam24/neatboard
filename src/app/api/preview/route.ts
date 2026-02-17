import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/modules/auth/auth.config";
import { generateResumeHTML } from "@/modules/export/export.service";
import type { ResumeContent } from "@/types/resume";

export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { content, templateId } = body as {
            content: ResumeContent;
            templateId: string;
        };

        if (!content || !templateId) {
            return NextResponse.json(
                { success: false, error: "Missing content or templateId" },
                { status: 400 }
            );
        }

        const html = generateResumeHTML(content, templateId);

        return new NextResponse(html, {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8" },
        });
    } catch (error) {
        console.error("Preview HTML error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to generate preview" },
            { status: 500 }
        );
    }
}
