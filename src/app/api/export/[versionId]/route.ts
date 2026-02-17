import { NextRequest, NextResponse } from "next/server";
import { exportToPDF } from "@/modules/export/export.service";
import { auth } from "@/modules/auth/auth.config";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ versionId: string }> }
) {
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

    const { versionId } = await params;

    const pdfBuffer = await exportToPDF(versionId, session.user.id);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Resume_${versionId}.pdf"`,
      },
    });
  } catch (error) {
    console.error("PDF export error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to export PDF" 
      },
      { status: 500 }
    );
  }
}
