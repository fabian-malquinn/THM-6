import type { Metadata } from "next";
import { SuccessView } from "@/components/success-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donasi Berhasil",
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; donation_id?: string }>;
}) {
  const params = await searchParams;
  const donationId = params.donation_id ? Number(params.donation_id) : null;
  return <SuccessView donationId={donationId} />;
}
