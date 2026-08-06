import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns, donations } from "@/db/schema";
import { getStripe } from "@/lib/stripe";
import { formatIDR, num } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const campaignId = Number(body.campaignId);
  const amountNum = num(body.amount as number | string);
  const isAnonymous = Boolean(body.isAnonymous);

  if (!Number.isInteger(campaignId) || campaignId <= 0) {
    return NextResponse.json({ error: "Campaign tidak valid" }, { status: 400 });
  }

  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ error: "Campaign tidak ditemukan" }, { status: 404 });
  }

  if (!Number.isFinite(amountNum) || amountNum <= 0) {
    return NextResponse.json({ error: "Nominal donasi tidak valid" }, { status: 400 });
  }

  const min = num(campaign.minDonation);
  if (amountNum < min) {
    return NextResponse.json(
      { error: `Minimal donasi ${formatIDR(min)}` },
      { status: 400 }
    );
  }

  const str = (v: unknown) =>
    typeof v === "string" && v.trim() ? v.trim() : null;

  const donorName = isAnonymous
    ? "Anonim"
    : str(body.donorName);

  const [donation] = await db
    .insert(donations)
    .values({
      campaignId,
      donorName,
      isAnonymous,
      email: str(body.email),
      amount: String(amountNum),
      message: str(body.message),
      status: "pending",
    })
    .returning();

  let session;
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "idr",
            // This Stripe account treats IDR as a 2-decimal currency, so the
            // minor-unit amount is rupiah * 100 (verified empirically: 50000
            // rupiah = unit_amount 5000000).
            unit_amount: Math.round(amountNum * 100),
            product_data: {
              name: `Donasi: ${campaign.title}`,
            },
          },
        },
      ],
      metadata: {
        donation_id: String(donation.id),
        campaign_id: String(campaign.id),
      },
      success_url: `${appUrl}/donation/success?session_id={CHECKOUT_SESSION_ID}&donation_id=${donation.id}`,
      cancel_url: `${appUrl}/donation/cancel`,
    });
  } catch (err) {
    console.error("Gagal membuat Checkout Session:", err);
    await db
      .update(donations)
      .set({ status: "failed" })
      .where(eq(donations.id, donation.id));
    return NextResponse.json(
      { error: "Gagal membuat sesi pembayaran, silakan coba lagi" },
      { status: 502 }
    );
  }

  await db
    .update(donations)
    .set({ paymentRef: session.id })
    .where(eq(donations.id, donation.id));

  return NextResponse.json({
    donationId: donation.id,
    checkoutUrl: session.url,
  });
}
