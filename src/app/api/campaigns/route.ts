import { NextRequest, NextResponse } from "next/server";
import { listCampaigns } from "@/lib/campaigns";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || undefined;
  const campaigns = await listCampaigns(q);
  return NextResponse.json({ campaigns });
}
