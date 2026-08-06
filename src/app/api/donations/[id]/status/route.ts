import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { donations } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const donationId = Number(id);
  if (!Number.isInteger(donationId) || donationId <= 0) {
    return NextResponse.json({ error: "ID donasi tidak valid" }, { status: 400 });
  }

  const [donation] = await db
    .select()
    .from(donations)
    .where(eq(donations.id, donationId))
    .limit(1);

  if (!donation) {
    return NextResponse.json({ error: "Donasi tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({
    id: donation.id,
    status: donation.status,
    amount: donation.amount,
    campaignId: donation.campaignId,
    donorName: donation.donorName,
    isAnonymous: donation.isAnonymous,
    paymentRef: donation.paymentRef,
  });
}
