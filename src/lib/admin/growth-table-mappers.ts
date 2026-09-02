import {
  GROWTH_API_KEY_PAGE_SIZE,
  GROWTH_VISIT_PAGE_SIZE,
} from "@/lib/admin/growth-params";

type RecentVisitRow = {
  id: number;
  created_at: string;
  visitor_id: string;
  user_id: string | null;
  user_email: string | null;
  path: string;
  referrer: string | null;
  referral_code: string | null;
  client_ip: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  device_type: string | null;
  user_agent: string | null;
  converted: boolean;
};

type RecentApiKeyRow = {
  id: string;
  created_at: string;
  key_prefix: string;
  key_type: string;
  name: string;
  user_id: string;
  user_email: string | null;
  last_used_at: string | null;
  revoked_at: string | null;
};

type RecentActivationRow = {
  user_id: string;
  user_email: string | null;
  signup_at: string;
  first_key_at: string | null;
  first_call_at: string;
  hours_signup_to_call: number;
  first_operation: string;
};

export function mapRecentVisitRows(rows: RecentVisitRow[]) {
  return rows.map((r) => ({
    id: String(r.id),
    createdAt: r.created_at,
    visitorId: r.visitor_id,
    userId: r.user_id,
    userEmail: r.user_email,
    path: r.path,
    referrer: r.referrer,
    referralCode: r.referral_code,
    clientIp: r.client_ip,
    country: r.country,
    region: r.region,
    city: r.city,
    deviceType: r.device_type,
    userAgent: r.user_agent,
    converted: Boolean(r.converted),
  }));
}

export function mapRecentApiKeyRows(rows: RecentApiKeyRow[]) {
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    keyPrefix: r.key_prefix,
    keyType: r.key_type,
    name: r.name,
    userId: r.user_id,
    userEmail: r.user_email,
    lastUsedAt: r.last_used_at,
    revokedAt: r.revoked_at,
  }));
}

export function mapRecentActivationRows(rows: RecentActivationRow[]) {
  return rows.map((r) => ({
    userId: r.user_id,
    userEmail: r.user_email,
    signupAt: r.signup_at,
    firstKeyAt: r.first_key_at,
    firstCallAt: r.first_call_at,
    hoursSignupToCall: Number(r.hours_signup_to_call),
    firstOperation: r.first_operation,
  }));
}

export function buildRecentVisitsPayload(
  rows: RecentVisitRow[],
  total: number,
  offset: number,
) {
  return {
    rows: mapRecentVisitRows(rows),
    total,
    limit: GROWTH_VISIT_PAGE_SIZE,
    offset,
  };
}

export function buildRecentApiKeysPayload(
  rows: RecentApiKeyRow[],
  total: number,
  offset: number,
  recentActivations: RecentActivationRow[],
) {
  return {
    recent: {
      rows: mapRecentApiKeyRows(rows),
      total,
      limit: GROWTH_API_KEY_PAGE_SIZE,
      offset,
    },
    recentActivations: mapRecentActivationRows(recentActivations),
  };
}
