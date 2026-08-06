import { eq, ilike, sql } from "drizzle-orm";
import { db } from "@/db";
import { campaigns, donations } from "@/db/schema";
import { progressPercent } from "@/lib/format";

/** Count of successful donations per campaign, keyed by campaignId. */
async function donorCounts() {
  const rows = await db
    .select({
      campaignId: donations.campaignId,
      count: sql<number>`count(*)::int`,
    })
    .from(donations)
    .where(eq(donations.status, "success"))
    .groupBy(donations.campaignId);
  return new Map(rows.map((r) => [r.campaignId, r.count]));
}

/** List campaigns, optionally filtered by title keyword (case-insensitive). */
export async function listCampaigns(q?: string) {
  const where = q ? ilike(campaigns.title, `%${q}%`) : undefined;
  const rows = await db
    .select()
    .from(campaigns)
    .where(where)
    .orderBy(sql`${campaigns.createdAt} desc`);
  const counts = await donorCounts();
  return rows.map((c) => ({
    ...c,
    donorCount: counts.get(c.id) ?? 0,
    progressPercent: progressPercent(c.collectedAmount, c.targetAmount),
  }));
}

/** Fetch a single campaign with donor count + progress, or null when missing. */
export async function getCampaign(id: number) {
  const [row] = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
  if (!row) return null;
  const counts = await donorCounts();
  return {
    ...row,
    donorCount: counts.get(row.id) ?? 0,
    progressPercent: progressPercent(row.collectedAmount, row.targetAmount),
  };
}
