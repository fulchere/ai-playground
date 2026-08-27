export type DeviceType = "mobile" | "tablet" | "desktop" | "unknown";

export type RequestGeo = {
  country: string | null;
  region: string | null;
  city: string | null;
};

const UA_MAX_LEN = 500;
const REFERRAL_CODE_MAX_LEN = 64;

const TABLET_RE = /ipad|tablet|playbook|silk|(android(?!.*mobile))/i;
const MOBILE_RE =
  /mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini|webos/i;

function trimHeader(value: string | null, maxLen: number): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

export function truncateUserAgent(ua: string | null): string | null {
  return trimHeader(ua, UA_MAX_LEN);
}

export function parseReferralCode(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.length > REFERRAL_CODE_MAX_LEN
    ? trimmed.slice(0, REFERRAL_CODE_MAX_LEN)
    : trimmed;
}

export function parseDeviceType(userAgent: string | null): DeviceType {
  if (!userAgent) return "unknown";
  if (TABLET_RE.test(userAgent)) return "tablet";
  if (MOBILE_RE.test(userAgent)) return "mobile";
  return "desktop";
}

export function getRequestGeo(request: Request): RequestGeo {
  return {
    country: trimHeader(request.headers.get("x-vercel-ip-country"), 8),
    region: trimHeader(request.headers.get("x-vercel-ip-country-region"), 64),
    city: trimHeader(request.headers.get("x-vercel-ip-city"), 128),
  };
}
