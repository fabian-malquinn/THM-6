export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 py-8 dark:border-stone-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-sm text-stone-500 sm:flex-row dark:text-stone-400">
        <span>© 2026 Donol. Dibuat untuk demo bootcamp.</span>
        <span>Pembayaran diproses aman melalui Stripe (mode uji coba).</span>
      </div>
    </footer>
  );
}
