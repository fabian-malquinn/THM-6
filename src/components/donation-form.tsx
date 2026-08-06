"use client";

import { useState } from "react";
import { Lock } from "@phosphor-icons/react";
import { formatIDR, num } from "@/lib/format";

const QUICK_AMOUNTS = [25000, 50000, 100000, 500000];

const inputClass =
  "h-12 w-full rounded-full border border-stone-300 bg-white px-4 text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

export function DonationForm({
  campaignId,
  minDonation,
}: {
  campaignId: number;
  minDonation: string;
}) {
  const min = num(minDonation);
  const [amount, setAmount] = useState<number | "">(QUICK_AMOUNTS[0]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amountValue = amount === "" ? 0 : amount;
  const amountValid = amountValue >= min;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amountValid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId,
          amount: amountValue,
          isAnonymous,
          donorName: isAnonymous ? null : name,
          email: email || null,
          message: message || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Terjadi kesalahan, coba lagi.");
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan, coba lagi."
      );
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <span className="mb-2 block text-sm font-medium text-stone-900 dark:text-stone-100">
          Nominal donasi
        </span>
        <div className="flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAmount(a)}
              aria-pressed={amount === a}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                amount === a
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-300 text-stone-700 hover:border-emerald-400 dark:border-stone-700 dark:text-stone-200"
              }`}
            >
              {formatIDR(a)}
            </button>
          ))}
        </div>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          value={amount}
          onChange={(e) =>
            setAmount(e.target.value === "" ? "" : Number(e.target.value))
          }
          placeholder="Nominal lain"
          aria-label="Nominal donasi"
          className={`${inputClass} mt-3`}
        />
        {!amountValid ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            Minimal donasi {formatIDR(min)}
          </p>
        ) : null}
      </div>

      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-5 w-5 rounded border-stone-300 accent-emerald-700"
        />
        <span className="text-sm text-stone-700 dark:text-stone-200">
          Donasi sebagai anonim
        </span>
      </label>

      <div>
        <label
          htmlFor="donor-name"
          className="mb-2 block text-sm font-medium text-stone-900 dark:text-stone-100"
        >
          Nama donatur
        </label>
        <input
          id="donor-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isAnonymous}
          placeholder="Nama Anda"
          className={`${inputClass} disabled:bg-stone-100 disabled:text-stone-400 dark:disabled:bg-stone-800`}
        />
      </div>

      <div>
        <label
          htmlFor="donor-email"
          className="mb-2 block text-sm font-medium text-stone-900 dark:text-stone-100"
        >
          Email{" "}
          <span className="font-normal text-stone-400">(opsional)</span>
        </label>
        <input
          id="donor-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@contoh.com"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="donor-message"
          className="mb-2 block text-sm font-medium text-stone-900 dark:text-stone-100"
        >
          Pesan atau doa{" "}
          <span className="font-normal text-stone-400">(opsional)</span>
        </label>
        <textarea
          id="donor-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder="Tulis pesan dukungan..."
          className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!amountValid || submitting}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Mengalihkan ke pembayaran..." : `Donasi ${formatIDR(amountValue)}`}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
        <Lock size={13} weight="bold" />
        Pembayaran diproses aman melalui Stripe (mode uji coba).
      </p>
    </form>
  );
}
