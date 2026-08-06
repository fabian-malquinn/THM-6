/** Drizzle returns numeric columns as strings — normalize to number. */
export function num(v: number | string | null | undefined): number {
  if (v == null) return 0;
  return typeof v === "string" ? parseFloat(v) : v;
}

export function formatIDR(v: number | string | null | undefined): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num(v));
}

export function formatNumber(v: number): string {
  return new Intl.NumberFormat("id-ID").format(v);
}

export function progressPercent(
  collected: number | string,
  target: number | string
): number {
  const c = num(collected);
  const t = num(target);
  if (t <= 0) return 0;
  return Math.min(100, Math.round((c / t) * 100));
}
