import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth.actions";
import { prisma } from "@/lib/db";
import { createCheckoutSession } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { referrerId, message } = body;

    if (!referrerId) {
      return NextResponse.json(
        { error: "Referrer ID is required" },
        { status: 400 },
      );
    }

    const referrerProfile = await prisma.referrerProfile.findFirst({
      where: {
        id: referrerId,
        verificationStatus: "VERIFIED",
        isActive: true,
      },
      include: {
        user: true,
        company: true,
      },
    });

    if (!referrerProfile) {
      return NextResponse.json(
        { error: "Referrer not found or not active" },
        { status: 404 },
      );
    }

    const availableSlots =
      referrerProfile.monthlyLimit - referrerProfile.referralsThisMonth;

    if (availableSlots <= 0) {
      return NextResponse.json(
        { error: "Referrer has no available slots" },
        { status: 400 },
      );
    }

    const existingRequest = await prisma.referralRequest.findFirst({
      where: {
        referrerProfileId: referrerId,
        candidateId: user.id,
        status: { in: ["PENDING", "ACCEPTED"] },
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: "You already have a pending request with this referrer" },
        { status: 409 },
      );
    }

    const referralRequest = await prisma.referralRequest.create({
      data: {
        referrerProfileId: referrerId,
        candidateId: user.id,
        referrerUserId: referrerProfile.userId,
        status: "PENDING",
        paymentRequired: true,
        paymentStatus: "PENDING",
        candidateMessage: message || null,
      },
    });

    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const session = await createCheckoutSession({
        requestId: referralRequest.id,
        candidateEmail: user.email || "",
        candidateName: user.name || "Candidate",
        referrerCompany: referrerProfile.company.name,
        referrerName: referrerProfile.user.name || "Referrer",
        successUrl: `${appUrl}/board/referrals?payment=success&requestId=${referralRequest.id}`,
        cancelUrl: `${appUrl}/board/referrals/${referrerId}?payment=cancelled`,
      });

      return NextResponse.json({
        success: true,
        requestId: referralRequest.id,
        checkoutUrl: session.url,
      });
    } catch (stripeError) {
      console.error("Stripe error:", stripeError);

      await prisma.referralRequest.update({
        where: { id: referralRequest.id },
        data: {
          paymentStatus: "FAILED",
          status: "CANCELLED",
        },
      });

      return NextResponse.json(
        { error: "Payment setup failed. Please try again." },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("Error creating referral request:", error);
    return NextResponse.json(
      { error: "Failed to create referral request" },
      { status: 500 },
    );
  }
}
