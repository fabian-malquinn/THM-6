import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import type Stripe from "stripe";
import { db } from "@/db";
import { campaigns, donations } from "@/db/schema";
import { getStripe } from "@/lib/stripe";
import { num } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Raw body is required for Stripe signature verification (not parsed JSON).
  const payload = await req.text();
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !secret) {
    return NextResponse.json(
      { error: "stripe-signature / STRIPE_WEBHOOK_SECRET missing" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, sig, secret);
  } catch (err) {
    console.error("Verifikasi webhook gagal:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const donationId = Number(session.metadata?.donation_id);
    const campaignId = Number(session.metadata?.campaign_id);

    if (session.payment_status === "paid" && Number.isInteger(donationId)) {
      await db.transaction(async (tx) => {
        const [donation] = await tx
          .select()
          .from(donations)
          .where(eq(donations.id, donationId))
          .limit(1);

        // Idempotency: only a `pending` donation transitions to success,
        // so duplicate webhooks (or the success-page fallback) never double-count.
        if (!donation || donation.status !== "pending") return;

        await tx
          .update(donations)
          .set({ status: "success", paymentRef: session.id })
          .where(eq(donations.id, donationId));

        if (Number.isInteger(campaignId)) {
          await tx
            .update(campaigns)
            .set({
              collectedAmount: sql`${campaigns.collectedAmount} + ${num(
                donation.amount
              )}`,
            })
            .where(eq(campaigns.id, campaignId));
        }
      });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const donationId = Number(session.metadata?.donation_id);
    if (Number.isInteger(donationId)) {
      await db.transaction(async (tx) => {
        const [donation] = await tx
          .select()
          .from(donations)
          .where(eq(donations.id, donationId))
          .limit(1);
        if (donation && donation.status === "pending") {
          await tx
            .update(donations)
            .set({ status: "failed" })
            .where(eq(donations.id, donationId));
        }
      });
    }
  }

  return NextResponse.json({ received: true });
}
