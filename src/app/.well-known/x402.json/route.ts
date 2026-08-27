import { buildX402Manifest } from "@/lib/discovery/x402-manifest";

const HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

export async function GET() {
  return Response.json(buildX402Manifest(), { status: 200, headers: HEADERS });
}

export async function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}
