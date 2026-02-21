import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe not configured" },
      { status: 500 },
    );
  }

  try {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing stripe-signature header" },
        { status: 400 },
      );
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );
    } catch (err) {
      console.error("[Webhook] Signature verification failed:", err);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any;
      const requestId = session.metadata?.requestId;

      if (requestId) {
        await prisma.referralRequest.update({
          where: { id: requestId },
          data: {
            paymentStatus: "COMPLETED",
            stripePaymentIntentId: session.payment_intent as string,
          },
        });
        console.log(`[Webhook] Payment completed for request ${requestId}`);
      }
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object as any;
      const requestId = session.metadata?.requestId;

      if (requestId) {
        await prisma.referralRequest.update({
          where: { id: requestId },
          data: {
            paymentStatus: "FAILED",
            status: "CANCELLED",
          },
        });
        console.log(`[Webhook] Payment expired for request ${requestId}`);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Webhook] Error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
