import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getCampaign } from "@/lib/campaigns";
import { DonationForm } from "@/components/donation-form";

export const dynamic = "force-dynamic";

export default async function DonatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await getCampaign(Number(id));
  if (!campaign) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <Link
        href={`/campaign/${campaign.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        <ArrowLeft size={16} weight="bold" />
        Kembali ke campaign
      </Link>

      <div className="mt-6 rounded-2xl border border-stone-200 p-6 dark:border-stone-800 md:p-8">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Donasi</h1>
        <p className="mt-2 text-stone-600 dark:text-stone-300">
          {campaign.title}
        </p>
        <div className="mt-6">
          <DonationForm
            campaignId={campaign.id}
            minDonation={campaign.minDonation}
          />
        </div>
      </div>
    </div>
  );
}
