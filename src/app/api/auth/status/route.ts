import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isSupabaseServiceConfigured } from "@/lib/supabase/service";

export async function GET() {
  return NextResponse.json({
    configured: isSupabaseConfigured(),
    serviceConfigured: isSupabaseServiceConfigured(),
  });
}
