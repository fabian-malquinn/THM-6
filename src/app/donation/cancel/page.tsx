import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Donasi Dibatalkan",
};

export default function CancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Donasi dibatalkan</h1>
      <p className="mt-3 text-stone-600 dark:text-stone-300">
        Tidak masalah. Jika berubah pikiran, Anda dapat mencoba lagi kapan saja.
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
