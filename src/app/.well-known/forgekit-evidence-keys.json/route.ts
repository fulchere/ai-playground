import { evidenceJwks } from "@/lib/evidence/keys";

export const dynamic = "force-dynamic";

/** Public JWKS for Evidence Pack Ed25519 signatures. */
export async function GET() {
  return Response.json(evidenceJwks(), {
    headers: {
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
