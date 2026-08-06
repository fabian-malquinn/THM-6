import Link from "next/link";
import { Heart } from "@phosphor-icons/react/dist/ssr";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/80 backdrop-blur dark:border-stone-800 dark:bg-stone-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-600 text-white">
            <Heart size={18} weight="fill" />
          </span>
          Donol
        </Link>
      </div>
    </header>
  );
}
