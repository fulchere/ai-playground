import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import { buildRecentApiKeysPayload } from "@/lib/admin/growth-table-mappers";
import {
  GROWTH_API_KEY_PAGE_SIZE,
  parseGrowthDays,
  parseGrowthOffset,
} from "@/lib/admin/growth-params";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export async function GET(request: Request) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const days = parseGrowthDays(searchParams);
  const keyOffset = parseGrowthOffset(searchParams, "keyOffset");

  const service = createServiceClient();
  const [recentApiKeysRes, recentApiKeysCountRes, recentActivationsRes] =
    await Promise.all([
      service.rpc("growth_recent_api_keys", {
        p_days: days,
        p_limit: GROWTH_API_KEY_PAGE_SIZE,
        p_offset: keyOffset,
      }),
      service.rpc("growth_recent_api_keys_count", { p_days: days }),
      service.rpc("growth_recent_activations", {
        p_days: days,
        p_limit: 25,
      }),
    ]);

  if (
    recentApiKeysRes.error ||
    recentApiKeysCountRes.error ||
    recentActivationsRes.error
  ) {
    console.error("[admin/growth/api-keys]", {
      recentApiKeys: recentApiKeysRes.error?.message,
      recentApiKeysCount: recentApiKeysCountRes.error?.message,
      recentActivations: recentActivationsRes.error?.message,
    });
    return NextResponse.json(
      { error: "Failed to load API key tables" },
      { status: 500 },
    );
  }

  const recentApiKeyRows = recentApiKeysRes.data ?? [];
  const recentApiKeysTotal = Number(recentApiKeysCountRes.data ?? 0);
  const recentActivationRows = recentActivationsRes.data ?? [];

  return NextResponse.json(
    buildRecentApiKeysPayload(
      recentApiKeyRows,
      recentApiKeysTotal,
      keyOffset,
      recentActivationRows,
    ),
  );
}
