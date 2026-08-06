"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react";
import { formatIDR, num } from "@/lib/format";

type Status = "loading" | "success" | "unknown";

export function SuccessView({ donationId }: { donationId: number | null }) {
  const validId = donationId != null && Number.isInteger(donationId);
  const [status, setStatus] = useState<Status>(validId ? "loading" : "unknown");
  const [amount, setAmount] = useState<string | null>(null);
  const [campaignId, setCampaignId] = useState<number | null>(null);

  useEffect(() => {
    if (!validId) return;
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch(`/api/donations/${donationId}/status`);
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || data.status !== "success") return;
        setStatus("success");
        setAmount(data.amount);
        setCampaignId(data.campaignId);
      } catch {
        // keep polling; the webhook is the source of truth
      }
    }

    check();
    const interval = setInterval(check, 1000);
    const timeout = setTimeout(() => {
      if (!cancelled) {
        setStatus((s) => (s === "loading" ? "unknown" : s));
      }
    }, 6000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [validId, donationId]);

  if (status === "loading") {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-stone-200 border-t-emerald-600 dark:border-stone-800 dark:border-t-emerald-500" />
        <p className="mt-6 text-stone-600 dark:text-stone-300">
          Memverifikasi donasi Anda...
        </p>
      </div>
    );
  }

  if (status === "unknown") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Pembayaran diterima</h1>
        <p className="mt-3 text-stone-600 dark:text-stone-300">
          Donasi Anda sedang diproses. Silakan cek kembali dalam beberapa saat.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-400">
        <CheckCircle size={32} weight="fill" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">Terima kasih!</h1>
      <p className="mt-3 text-stone-600 dark:text-stone-300">
        Donasi sebesar{" "}
        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
          {formatIDR(num(amount ?? "0"))}
        </span>{" "}
        berhasil diterima.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {campaignId != null ? (
          <Link
            href={`/campaign/${campaignId}`}
            className="inline-block rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            Lihat Campaign
          </Link>
        ) : null}
        <Link
          href="/"
          className="inline-block rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 transition-colors hover:border-stone-400 dark:border-stone-700 dark:text-stone-200"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
