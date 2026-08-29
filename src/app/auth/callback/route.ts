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
import { fetchGitHubPublicProfile } from "@/lib/trust/github-profile";
import {
  evaluateSignupTrust,
  extractSignupIp,
  grantBaseCredits,
  loadTrustContext,
  mergeGitHubProfile,
  parseGitHubMetadata,
  persistTrustCheck,
} from "@/lib/trust/signup-trust";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";
import { VISITOR_COOKIE, parseVisitorId } from "@/lib/analytics/visits";
import { createDefaultApiKeyForUser } from "@/lib/api-keys/create-default";
import { NEW_KEY_FLASH_COOKIE } from "@/lib/api-keys/constants";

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
        const visitorId = parseVisitorId(
          cookieStore.get(VISITOR_COOKIE)?.value,
        );
        const signupIp = extractSignupIp(request);

        const { data: profile } = await service
          .from("profiles")
          .select("created_at, referred_by, trust_status, visitor_id")
          .eq("id", userId)
          .single();

        const profileUpdate: { last_active_at: string; visitor_id?: string } = {
          last_active_at: now,
        };
        if (visitorId && !profile?.visitor_id) {
          profileUpdate.visitor_id = visitorId;
        }
        await service.from("profiles").update(profileUpdate).eq("id", userId);

        await grantAdminIfEligible(
          service,
          userId,
          sessionData.user.email,
        );

        const createdAt = profile?.created_at
          ? new Date(profile.created_at).getTime()
          : Date.now();
        const isNewUser = Date.now() - createdAt < 5 * 60 * 1000;
        const needsTrustCheck =
          isNewUser || profile?.trust_status === "pending";

        if (needsTrustCheck) {
          const ip = getClientIp(request);
          const { allowed } = await checkIpRateLimit(
            "signup",
            ip,
            5,
            24 * 60 * 60,
          );
          if (!allowed) {
            await persistTrustCheck(service, {
              trusted: false,
              reason: "signup_ip_velocity",
              signals: {
                userId,
                email: sessionData.user.email ?? null,
                emailVerified: false,
                githubId: null,
                githubUsername: null,
                githubAccountCreatedAt: null,
                githubPublicRepos: null,
                githubFollowers: null,
                signupIp,
                referrerId: null,
                referrerSignupIp: null,
                recentSignupsFromIp: 99,
                referrerSignupsLast7d: 0,
              },
            });
          } else {
            const ghMeta = parseGitHubMetadata(sessionData.user);
            const ghProfile = ghMeta.githubUsername
              ? await fetchGitHubPublicProfile(ghMeta.githubUsername)
              : null;

            if (ghMeta.githubUsername && !ghProfile) {
              await persistTrustCheck(service, {
                trusted: false,
                reason: "github_profile_unavailable",
                signals: {
                  userId,
                  email: sessionData.user.email ?? null,
                  emailVerified: ghMeta.emailVerified,
                  githubId: ghMeta.githubId,
                  githubUsername: ghMeta.githubUsername,
                  githubAccountCreatedAt: null,
                  githubPublicRepos: null,
                  githubFollowers: null,
                  signupIp,
                  referrerId: null,
                  referrerSignupIp: null,
                  recentSignupsFromIp: 0,
                  referrerSignupsLast7d: 0,
                },
              });
            } else {
            const ghFields = mergeGitHubProfile(
              {
                githubAccountCreatedAt: null,
                githubPublicRepos: null,
                githubFollowers: null,
              },
              ghProfile,
            );

            let referrerId: string | null = null;
            if (refCode && !profile?.referred_by) {
              const { data: referrer } = await service
                .from("profiles")
                .select("id")
                .eq("referral_code", refCode)
                .neq("id", userId)
                .maybeSingle();
              referrerId = referrer?.id ?? null;
            }

            const signals = await loadTrustContext(service, {
              userId,
              email: sessionData.user.email ?? null,
              emailVerified: ghMeta.emailVerified,
              githubId: ghMeta.githubId,
              githubUsername: ghMeta.githubUsername,
              ...ghFields,
              signupIp,
              referrerId,
            });

            const evaluation = evaluateSignupTrust(signals);
            await persistTrustCheck(service, evaluation);

            if (evaluation.trusted) {
              await grantBaseCredits(service, userId);

              if (referrerId && !profile?.referred_by) {
                await service
                  .from("profiles")
                  .update({ referred_by: referrerId })
                  .eq("id", userId);
                await applyReferralSignupBonus(userId);
              }
            }
            }
          }
        } else if (profile?.trust_status === "trusted") {
          if (refCode && !profile.referred_by) {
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
        }

        if (isNewUser) {
          const { data: afterTrust } = await service
            .from("profiles")
            .select("trust_status")
            .eq("id", userId)
            .single();
          if (afterTrust?.trust_status === "trusted") {
            await sendEmail({ userId, template: "welcome" });
          }
        }

        const { data: finalProfile } = await service
          .from("profiles")
          .select("trust_status")
          .eq("id", userId)
          .single();

        let newApiKey: string | null = null;
        if (finalProfile?.trust_status === "trusted") {
          newApiKey = await createDefaultApiKeyForUser(service, userId);
        }

        const response = NextResponse.redirect(new URL(next, origin));
        response.cookies.delete("fk_ref");
        if (newApiKey) {
          response.cookies.set(NEW_KEY_FLASH_COOKIE, newApiKey, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 300,
            path: "/",
            sameSite: "lax",
          });
        }
        return response;
      }

      const response = NextResponse.redirect(new URL(next, origin));
      response.cookies.delete("fk_ref");
      return response;
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth", request.url));
}
