import { NextResponse } from "next/server";
import { getPublicStats } from "@/lib/stats/public-stats";

export async function GET() {
  const stats = await getPublicStats();
  return NextResponse.json(stats, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
