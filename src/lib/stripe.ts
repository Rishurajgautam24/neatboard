import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("[Stripe] STRIPE_SECRET_KEY not configured - payments disabled");
}

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2026-01-28.clover",
    })
  : null;

export const REFERRAL_PRICE_CENTS = 5000;

export async function createCheckoutSession(params: {
  requestId: string;
  candidateEmail: string;
  candidateName: string;
  referrerCompany: string;
  referrerName: string;
  successUrl: string;
  cancelUrl: string;
}) {
  if (!stripe) {
    throw new Error("Stripe is not configured");
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    customer_email: params.candidateEmail,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Referral Request",
            description: `Referral from ${params.referrerName} at ${params.referrerCompany}`,
          },
          unit_amount: REFERRAL_PRICE_CENTS,
        },
        quantity: 1,
      },
    ],
    metadata: {
      requestId: params.requestId,
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  });

  return session;
}

export async function retrieveSession(sessionId: string) {
  if (!stripe) {
    throw new Error("Stripe is not configured");
  }

  return stripe.checkout.sessions.retrieve(sessionId);
}

export async function constructWebhookEvent(
  payload: string | Buffer,
  signature: string,
) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error("Stripe is not configured");
  }

  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET,
  );
}
