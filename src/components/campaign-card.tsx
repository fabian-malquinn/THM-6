import Image from "next/image";
import Link from "next/link";
import { formatIDR, formatNumber } from "@/lib/format";
import { ProgressBar } from "@/components/progress-bar";

/** Enriched campaign row as returned by listCampaigns()/getCampaign(). */
export type CampaignCardData = {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  category: string | null;
  targetAmount: string;
  collectedAmount: string;
  minDonation: string;
  donorCount: number;
  progressPercent: number;
};

export function CampaignCard({ campaign }: { campaign: CampaignCardData }) {
  return (
    <Link
      href={`/campaign/${campaign.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-colors hover:border-emerald-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700"
    >
      <div className="relative aspect-[3/2] overflow-hidden">
        <Image
          src={campaign.imageUrl ?? ""}
          alt={campaign.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {campaign.category ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-stone-700 backdrop-blur dark:bg-stone-950/80 dark:text-stone-200">
            {campaign.category}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-base font-semibold leading-snug text-stone-900 dark:text-stone-100">
          {campaign.title}
        </h3>
        <div className="mt-auto space-y-2">
          <ProgressBar percent={campaign.progressPercent} />
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {formatIDR(campaign.collectedAmount)}
            </span>
            <span className="text-stone-500 dark:text-stone-400">
              dari {formatIDR(campaign.targetAmount)}
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {formatNumber(campaign.donorCount)} donatur
          </p>
        </div>
      </div>
    </Link>
  );
}
