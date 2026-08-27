import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/send";
import { applyReferralSignupBonus } from "@/lib/referral";
import { grantAdminIfEligible } from "@/lib/auth/admin";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/login?error=config", request.url));
  }

  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { data: sessionData, error } =
      await supabase.auth.exchangeCodeForSession(code);
    if (!error && sessionData.user) {
      const userId = sessionData.user.id;
      const now = new Date().toISOString();

      if (isSupabaseServiceConfigured()) {
        const service = createServiceClient();
        const cookieStore = await cookies();
        const refCode = cookieStore.get("fk_ref")?.value;

        const { data: profile } = await service
          .from("profiles")
          .select("created_at, referred_by")
          .eq("id", userId)
          .single();

        await service
          .from("profiles")
          .update({ last_active_at: now })
          .eq("id", userId);

        await grantAdminIfEligible(
          service,
          userId,
          sessionData.user.email,
        );

        if (refCode && !profile?.referred_by) {
          const { data: referrer } = await service
            .from("profiles")
            .select("id")
            .eq("referral_code", refCode)
            .neq("id", userId)
            .maybeSingle();
          if (referrer) {
            await service
              .from("profiles")
              .update({ referred_by: referrer.id })
              .eq("id", userId);
            await applyReferralSignupBonus(userId);
          }
        }

        const createdAt = profile?.created_at
          ? new Date(profile.created_at).getTime()
          : Date.now();
        const isNewUser = Date.now() - createdAt < 5 * 60 * 1000;
        if (isNewUser) {
          await sendEmail({ userId, template: "welcome" });
        }
      }

      const response = NextResponse.redirect(new URL(next, origin));
      response.cookies.delete("fk_ref");
      return response;
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth", request.url));
}
