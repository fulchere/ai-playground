import { getProtectedResourceMetadata } from "@/lib/discovery/auth-md";

const CACHE_CONTROL = "public, max-age=3600";

function headers(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "Cache-Control": CACHE_CONTROL,
  };
}

export async function GET() {
  return Response.json(getProtectedResourceMetadata(), {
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
