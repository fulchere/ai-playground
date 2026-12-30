import { cookies } from "next/headers";
import { sendEmail } from "@/lib/email/send";
import { applyReferralSignupBonus } from "@/lib/referral";
import { grantAdminIfEligible } from "@/lib/auth/admin";
import { fetchGitHubPublicProfile } from "@/lib/trust/github-profile";
import {
  evaluateEmailSignupTrust,
  evaluateSignupTrust,
  extractSignupIp,
  grantBaseCredits,
  loadTrustContext,
  mergeGitHubProfile,
  persistTrustCheck,
} from "@/lib/trust/signup-trust";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";
import { VISITOR_COOKIE, parseVisitorId } from "@/lib/analytics/visits";
import { createDefaultApiKeyForUser } from "@/lib/api-keys/create-default";
import type { DbClient } from "@/lib/db/client";
import { getSql } from "@/lib/db";

export type SignInProvider = "github" | "email";

export type CompleteSignInInput = {
  service: DbClient;
  userId: string;
  email: string | null;
  provider: SignInProvider;
  emailVerified: boolean;
  githubId?: string | null;
  githubUsername?: string | null;
  request: Request;
};

export type CompleteSignInResult = {
  isNewUser: boolean;
  newApiKey: string | null;
};

/**
 * Post-authentication bookkeeping, shared by the GitHub OAuth and
 * magic-link callbacks: profile touch-up, admin allowlist, signup trust
 * evaluation, base credits, referral handling, welcome email, and the
 * first API key. Replaces the Supabase auth callback's inline logic.
 */
export async function completeSignIn(
  input: CompleteSignInInput,
): Promise<CompleteSignInResult> {
  const { service, userId, email, provider, request } = input;
  const now = new Date().toISOString();
  const cookieStore = await cookies();
  const refCode = cookieStore.get("fk_ref")?.value;
  const visitorId = parseVisitorId(cookieStore.get(VISITOR_COOKIE)?.value);
  const signupIp = extractSignupIp(request);

  await getSql()`
    update users
    set last_sign_in_at = now(), updated_at = now()
    where id = ${userId}
  `;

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

  await grantAdminIfEligible(service, userId, email);

  const createdAt = profile?.created_at
    ? new Date(profile.created_at).getTime()
    : Date.now();
  const isNewUser = Date.now() - createdAt < 5 * 60 * 1000;
  const needsTrustCheck = isNewUser || profile?.trust_status === "pending";

  if (needsTrustCheck) {
    const ip = getClientIp(request);
    const { allowed } = await checkIpRateLimit("signup", ip, 5, 24 * 60 * 60);
    if (!allowed) {
      await persistTrustCheck(service, {
        trusted: false,
        reason: "signup_ip_velocity",
        signals: {
          userId,
          email,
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
          signupProvider: provider,
        },
      });
    } else {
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

      if (provider === "github") {
        const ghProfile =
          input.githubUsername
            ? await fetchGitHubPublicProfile(input.githubUsername)
            : null;

        if (input.githubUsername && !ghProfile) {
          await persistTrustCheck(service, {
            trusted: false,
            reason: "github_profile_unavailable",
            signals: {
              userId,
              email,
              emailVerified: input.emailVerified,
              githubId: input.githubId ?? null,
              githubUsername: input.githubUsername,
              githubAccountCreatedAt: null,
              githubPublicRepos: null,
              githubFollowers: null,
              signupIp,
              referrerId,
              referrerSignupIp: null,
              recentSignupsFromIp: 0,
              referrerSignupsLast7d: 0,
              signupProvider: "github",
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

          const signals = await loadTrustContext(service, {
            userId,
            email,
            emailVerified: input.emailVerified,
            githubId: input.githubId ?? null,
            githubUsername: input.githubUsername ?? null,
            ...ghFields,
            signupIp,
            referrerId,
          });
          signals.signupProvider = "github";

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
      } else {
        const signals = await loadTrustContext(service, {
          userId,
          email,
          emailVerified: input.emailVerified,
          githubId: null,
          githubUsername: null,
          githubAccountCreatedAt: null,
          githubPublicRepos: null,
          githubFollowers: null,
          signupIp,
          referrerId,
        });
        signals.signupProvider = "email";

        const evaluation = evaluateEmailSignupTrust(signals);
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
  } else if (profile?.trust_status === "trusted" && refCode && !profile.referred_by) {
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

  return { isNewUser, newApiKey };
}
