import { getAuthMdBody } from "@/lib/discovery/auth-md";

const CONTENT_TYPE = "text/markdown; charset=utf-8";
const CACHE_CONTROL = "public, max-age=3600";

function headers(): HeadersInit {
  return {
    "Content-Type": CONTENT_TYPE,
    "Cache-Control": CACHE_CONTROL,
  };
}

export async function GET() {
  return new Response(getAuthMdBody(), {
    status: 200,
    headers: headers(),
  });
}

export async function HEAD() {
  return new Response(null, {
    status: 200,
    headers: headers(),
  });
}
