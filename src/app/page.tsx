import Image from "next/image";
import Link from "next/link";
import { MagnifyingGlass, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { listCampaigns } from "@/lib/campaigns";
import { formatIDR, formatNumber, num } from "@/lib/format";
import { CampaignCard } from "@/components/campaign-card";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "Pilih campaign",
    desc: "Temukan campaign yang paling ingin Anda bantu.",
  },
  {
    title: "Isi nominal donasi",
    desc: "Tentukan jumlah donasi, identitas opsional, dan pesan.",
  },
  {
    title: "Bayar dan sebarkan",
    desc: "Pembayaran aman. Bagikan campaign untuk memperluas dampak.",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim().toLowerCase();

  const all = await listCampaigns();
  const campaigns = query
    ? all.filter((c) => c.title.toLowerCase().includes(query))
    : all;

  const totalCollected = all.reduce((acc, c) => acc + num(c.collectedAmount), 0);
  const totalDonors = all.reduce((acc, c) => acc + c.donorCount, 0);

  return (
    <>
      {/* Hero: split layout, left copy + right image */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold leading-tight tracking-tighter md:text-5xl lg:text-6xl">
              Kebaikan dimulai dari satu donasi.
            </h1>
            <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-stone-600 dark:text-stone-300">
              Donol menghubungkan Anda dengan campaign terpercaya. Setiap rupiah
              tersalurkan langsung, progresnya transparan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#campaigns"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                Lihat Campaign
                <ArrowRight size={16} weight="bold" />
              </a>
              <a
                href="#cara-donasi"
                className="rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 transition-colors hover:border-stone-400 dark:border-stone-700 dark:text-stone-200"
              >
                Cara Berdonasi
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <Image
                src="https://picsum.photos/seed/berbagi-kebaikan/800/1000"
                alt="Orang saling berbagi bantuan"
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900">
              <p className="text-xs text-stone-500">Total terkumpul</p>
              <p className="mt-1 text-lg font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                {formatIDR(totalCollected)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real aggregate stats */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="grid grid-cols-3 gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-6 dark:border-stone-800 dark:bg-stone-900">
          <div>
            <p className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl dark:text-stone-100">
              {formatIDR(totalCollected)}
            </p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Dana terkumpul
            </p>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl dark:text-stone-100">
              {formatNumber(all.length)}
            </p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Campaign aktif
            </p>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl dark:text-stone-100">
              {formatNumber(totalDonors)}
            </p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Total donatur
            </p>
          </div>
        </div>
      </section>

      {/* Campaign grid + search */}
      <section id="campaigns" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              {q ? "Hasil pencarian" : "Campaign Terbaru"}
            </h2>
            <p className="mt-2 text-stone-500 dark:text-stone-400">
              {campaigns.length} campaign
            </p>
          </div>
          <form action="/" method="get" className="flex w-full gap-2 sm:w-auto">
            <label htmlFor="q" className="sr-only">
              Cari campaign
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q ?? ""}
              placeholder="Cari campaign..."
              className="h-11 w-full rounded-full border border-stone-300 bg-white px-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 sm:w-72 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-700 text-white transition-colors hover:bg-emerald-800"
            >
              <MagnifyingGlass size={18} weight="bold" />
            </button>
          </form>
        </div>

        {campaigns.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-stone-300 p-12 text-center dark:border-stone-700">
            <p className="text-stone-600 dark:text-stone-300">
              Tidak ada campaign yang cocok dengan &ldquo;{q}&rdquo;.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Tampilkan semua campaign
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section
        id="cara-donasi"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20"
      >
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Cara Berdonasi
        </h2>
        <p className="mt-2 max-w-[52ch] text-stone-500 dark:text-stone-400">
          Tiga langkah sederhana untuk mulai membantu.
        </p>
        <div className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="border-l-2 border-emerald-600 pl-4 dark:border-emerald-500"
            >
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                0{i + 1}
              </p>
              <h3 className="mt-2 font-semibold text-stone-900 dark:text-stone-100">
                {step.title}
              </h3>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
