import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();

    const domains = await prisma.allowedDomain.findMany({
      orderBy: { domain: "asc" },
    });

    return NextResponse.json({ domains });
  } catch (error) {
    console.error("Error fetching domains:", error);
    return NextResponse.json(
      { error: "Failed to fetch domains" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { domain, label } = body;

    if (!domain) {
      return NextResponse.json(
        { error: "Domain is required" },
        { status: 400 },
      );
    }

    const normalizedDomain = domain.toLowerCase().trim();

    const existing = await prisma.allowedDomain.findUnique({
      where: { domain: normalizedDomain },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Domain already exists" },
        { status: 400 },
      );
    }

    const newDomain = await prisma.allowedDomain.create({
      data: {
        domain: normalizedDomain,
        label: label || null,
      },
    });

    return NextResponse.json({ domain: newDomain }, { status: 201 });
  } catch (error) {
    console.error("Error creating domain:", error);
    return NextResponse.json(
      { error: "Failed to create domain" },
      { status: 500 },
    );
  }
}
