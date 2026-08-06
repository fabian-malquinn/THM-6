import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getCampaign } from "@/lib/campaigns";
import { formatIDR, formatNumber } from "@/lib/format";
import { ProgressBar } from "@/components/progress-bar";

export const dynamic = "force-dynamic";

export default async function CampaignDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await getCampaign(Number(id));
  if (!campaign) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        <ArrowLeft size={16} weight="bold" />
        Kembali ke Beranda
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
            <Image
              src={campaign.imageUrl ?? ""}
              alt={campaign.title}
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="mt-8">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              {campaign.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-stone-600 dark:text-stone-300">
              {campaign.description}
            </p>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 dark:border-stone-800 dark:bg-stone-900">
            {campaign.category ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                {campaign.category}
              </p>
            ) : null}
            <div className="mt-4 space-y-3">
              <ProgressBar percent={campaign.progressPercent} />
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                  {formatIDR(campaign.collectedAmount)}
                </p>
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  dari {formatIDR(campaign.targetAmount)}
                </p>
              </div>
              <p className="text-sm text-stone-500 dark:text-stone-400">
                {formatNumber(campaign.donorCount)} donatur telah berdonasi
              </p>
            </div>
            <Link
              href={`/campaign/${campaign.id}/donate`}
              className="mt-6 block w-full rounded-full bg-emerald-700 px-6 py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.98]"
            >
              Donasi Sekarang
            </Link>
            <p className="mt-3 text-center text-xs text-stone-500 dark:text-stone-400">
              Minimal donasi {formatIDR(campaign.minDonation)}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
