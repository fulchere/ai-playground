import type { SupabaseClient } from "@supabase/supabase-js";
import { isDisposableEmailDomain, isGithubNoreplyEmail } from "@/lib/trust/disposable-domains";
import type { GitHubPublicProfile } from "@/lib/trust/github-profile";

import { FREE_TIER_CREDITS } from "@/lib/pricing";

export const BASE_SIGNUP_CREDITS = FREE_TIER_CREDITS;

export type TrustBlockReason =
  | "github_account_too_new"
  | "empty_new_github_account"
  | "unverified_anonymous_email"
  | "disposable_email"
  | "signup_ip_velocity"
  | "referrer_ip_match"
  | "referrer_velocity"
  | "github_profile_unavailable";

export const TRUST_BLOCK_LABELS: Record<TrustBlockReason, string> = {
  github_account_too_new: "GitHub account younger than 7 days",
  empty_new_github_account: "Empty GitHub account (<30 days, no repos/followers)",
  unverified_anonymous_email: "No verified email on file",
  disposable_email: "Disposable email domain",
  signup_ip_velocity: "Too many signups from same IP (24h)",
  referrer_ip_match: "Signup IP matches referrer",
  referrer_velocity: "Referrer exceeded signup velocity limit",
  github_profile_unavailable: "Could not verify GitHub profile",
};

export type SignupTrustSignals = {
  userId: string;
  email: string | null;
  emailVerified: boolean;
  githubId: string | null;
  githubUsername: string | null;
  githubAccountCreatedAt: string | null;
  githubPublicRepos: number | null;
  githubFollowers: number | null;
  signupIp: string | null;
  referrerId: string | null;
  referrerSignupIp: string | null;
  recentSignupsFromIp: number;
  referrerSignupsLast7d: number;
  signupProvider?: "email" | "github";
};

export type TrustEvaluation = {
  trusted: boolean;
  reason?: TrustBlockReason;
  signals: SignupTrustSignals;
};

const GITHUB_MIN_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const EMPTY_ACCOUNT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const IP_VELOCITY_THRESHOLD = 2;
const REFERRER_VELOCITY_THRESHOLD = 5;

function githubAccountAgeMs(createdAt: string | null): number | null {
  if (!createdAt) return null;
  const t = new Date(createdAt).getTime();
  if (Number.isNaN(t)) return null;
  return Date.now() - t;
}

function evaluateSharedSignupTrust(
  signals: Pick<
    SignupTrustSignals,
    | "email"
    | "signupIp"
    | "referrerId"
    | "referrerSignupIp"
    | "recentSignupsFromIp"
    | "referrerSignupsLast7d"
  >,
): TrustBlockReason | null {
  if (isDisposableEmailDomain(signals.email)) return "disposable_email";
  if (signals.recentSignupsFromIp >= IP_VELOCITY_THRESHOLD) {
    return "signup_ip_velocity";
  }
  if (
    signals.signupIp &&
    signals.referrerSignupIp &&
    signals.signupIp === signals.referrerSignupIp
  ) {
    return "referrer_ip_match";
  }
  if (
    signals.referrerId &&
    signals.referrerSignupsLast7d >= REFERRER_VELOCITY_THRESHOLD
  ) {
    return "referrer_velocity";
  }
  return null;
}

export function evaluateSignupTrust(signals: SignupTrustSignals): TrustEvaluation {
  const ageMs = githubAccountAgeMs(signals.githubAccountCreatedAt);

  if (ageMs !== null && ageMs < GITHUB_MIN_AGE_MS) {
    return { trusted: false, reason: "github_account_too_new", signals };
  }

  if (
    ageMs !== null &&
    ageMs < EMPTY_ACCOUNT_MAX_AGE_MS &&
    (signals.githubPublicRepos ?? 0) === 0 &&
    (signals.githubFollowers ?? 0) === 0
  ) {
    return { trusted: false, reason: "empty_new_github_account", signals };
  }

  const anonymousEmail =
    !signals.email ||
    isGithubNoreplyEmail(signals.email);
  if (!signals.emailVerified && anonymousEmail) {
    return { trusted: false, reason: "unverified_anonymous_email", signals };
  }

  const sharedReason = evaluateSharedSignupTrust(signals);
  if (sharedReason) {
    return { trusted: false, reason: sharedReason, signals };
  }

  return { trusted: true, signals };
}

export function evaluateEmailSignupTrust(
  signals: SignupTrustSignals,
): TrustEvaluation {
  if (!signals.email || !signals.emailVerified) {
    return { trusted: false, reason: "unverified_anonymous_email", signals };
  }

  const sharedReason = evaluateSharedSignupTrust(signals);
  if (sharedReason) {
    return { trusted: false, reason: sharedReason, signals };
  }

  return { trusted: true, signals };
}

export function extractSignupIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || null;
}

export function parseGitHubMetadata(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): {
  githubId: string | null;
  githubUsername: string | null;
  emailVerified: boolean;
} {
  const meta = user.user_metadata ?? {};
  const providerId = meta.provider_id ?? meta.sub;
  const username =
    (meta.preferred_username as string | undefined) ??
    (meta.user_name as string | undefined) ??
    null;
  const emailVerified = Boolean(meta.email_verified);

  return {
    githubId: providerId != null ? String(providerId) : null,
    githubUsername: username,
    emailVerified,
  };
}

export type SignupAuthProvider = "email" | "github";

export function detectSignupProvider(user: {
  app_metadata?: Record<string, unknown>;
  identities?: Array<{ provider: string }>;
}): SignupAuthProvider {
  const identities = user.identities ?? [];

  if (identities.length === 1) {
    const provider = identities[0]!.provider;
    if (provider === "github") return "github";
    if (provider === "email") return "email";
  }

  const primary = user.app_metadata?.provider;
  if (primary === "github") return "github";
  if (primary === "email") return "email";

  if (identities.some((i) => i.provider === "github")) return "github";
  if (identities.some((i) => i.provider === "email")) return "email";

  return "email";
}

export function parseEmailMetadata(user: {
  email?: string | null;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
}): { email: string | null; emailVerified: boolean } {
  return {
    email: user.email ?? null,
    emailVerified: Boolean(user.email_confirmed_at ?? user.confirmed_at),
  };
}

export function resolveGitHubTrustMetadata(user: {
  user_metadata?: Record<string, unknown>;
  identities?: Array<{
    provider: string;
    identity_data?: Record<string, unknown>;
  }>;
}): {
  githubId: string | null;
  githubUsername: string | null;
  emailVerified: boolean;
} {
  const ghIdentity = user.identities?.find((i) => i.provider === "github");
  const data = ghIdentity?.identity_data ?? user.user_metadata ?? {};

  const githubId =
    data.provider_id != null
      ? String(data.provider_id)
      : data.sub != null && ghIdentity
        ? String(data.sub)
        : null;

  const githubUsername =
    (data.preferred_username as string | undefined) ??
    (data.user_name as string | undefined) ??
    (data.login as string | undefined) ??
    null;

  return {
    githubId,
    githubUsername,
    emailVerified: Boolean(data.email_verified),
  };
}

export function mergeGitHubProfile(
  signals: Pick<
    SignupTrustSignals,
    "githubAccountCreatedAt" | "githubPublicRepos" | "githubFollowers"
  >,
  profile: GitHubPublicProfile | null,
): Pick<
  SignupTrustSignals,
  "githubAccountCreatedAt" | "githubPublicRepos" | "githubFollowers"
> {
  if (!profile) return signals;
  return {
    githubAccountCreatedAt: profile.created_at,
    githubPublicRepos: profile.public_repos,
    githubFollowers: profile.followers,
  };
}

export async function loadTrustContext(
  service: SupabaseClient,
  params: {
    userId: string;
    email: string | null;
    emailVerified: boolean;
    githubId: string | null;
    githubUsername: string | null;
    githubAccountCreatedAt: string | null;
    githubPublicRepos: number | null;
    githubFollowers: number | null;
    signupIp: string | null;
    referrerId: string | null;
  },
): Promise<SignupTrustSignals> {
  let recentSignupsFromIp = 0;
  if (params.signupIp) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await service
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("signup_ip", params.signupIp)
      .gte("created_at", since)
      .neq("id", params.userId);
    recentSignupsFromIp = count ?? 0;
  }

  let referrerSignupIp: string | null = null;
  let referrerSignupsLast7d = 0;
  if (params.referrerId) {
    const { data: referrer } = await service
      .from("profiles")
      .select("signup_ip")
      .eq("id", params.referrerId)
      .single();
    referrerSignupIp = referrer?.signup_ip ?? null;

    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count } = await service
      .from("referral_events")
      .select("id", { count: "exact", head: true })
      .eq("referrer_id", params.referrerId)
      .eq("event_type", "signup")
      .gte("created_at", since7d);
    referrerSignupsLast7d = count ?? 0;
  }

  return {
    userId: params.userId,
    email: params.email,
    emailVerified: params.emailVerified,
    githubId: params.githubId,
    githubUsername: params.githubUsername,
    githubAccountCreatedAt: params.githubAccountCreatedAt,
    githubPublicRepos: params.githubPublicRepos,
    githubFollowers: params.githubFollowers,
    signupIp: params.signupIp,
    referrerId: params.referrerId,
    referrerSignupIp,
    recentSignupsFromIp,
    referrerSignupsLast7d,
  };
}

export async function persistTrustCheck(
  service: SupabaseClient,
  evaluation: TrustEvaluation,
): Promise<void> {
  const { signals, trusted, reason } = evaluation;
  const status = trusted ? "trusted" : "blocked";

  await service
    .from("profiles")
    .update({
      github_id: signals.githubId,
      github_username: signals.githubUsername,
      github_account_created_at: signals.githubAccountCreatedAt,
      github_public_repos: signals.githubPublicRepos,
      github_followers: signals.githubFollowers,
      signup_ip: signals.signupIp,
      trust_status: status,
      trust_block_reason: reason ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", signals.userId);

  await service.from("signup_trust_checks").insert({
    user_id: signals.userId,
    signals: signals as unknown as Record<string, unknown>,
    decision: status,
    block_reason: reason ?? null,
  });
}

export async function grantBaseCredits(
  service: SupabaseClient,
  userId: string,
  credits = BASE_SIGNUP_CREDITS,
): Promise<void> {
  const { data: profile } = await service
    .from("profiles")
    .select("free_credits_remaining, account_type")
    .eq("id", userId)
    .single();

  if (!profile) return;
  if (Number(profile.free_credits_remaining) >= credits) {
    await service
      .from("profiles")
      .update({
        trust_status: "trusted",
        trust_block_reason: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);
    return;
  }

  await service
    .from("profiles")
    .update({
      free_credits_remaining: credits,
      free_credits_reset_at: new Date().toISOString(),
      trust_status: "trusted",
      trust_block_reason: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}

export async function unblockUser(
  service: SupabaseClient,
  userId: string,
  note?: string,
): Promise<void> {
  await grantBaseCredits(service, userId);

  const { data: latest } = await service
    .from("signup_trust_checks")
    .select("id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latest) {
    await service
      .from("signup_trust_checks")
      .update({
        reviewed_at: new Date().toISOString(),
        review_note: note ?? "Admin unblock",
      })
      .eq("id", latest.id);
  }
}

export async function isUserTrusted(
  service: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data } = await service
    .from("profiles")
    .select("trust_status")
    .eq("id", userId)
    .single();
  return data?.trust_status === "trusted";
}
