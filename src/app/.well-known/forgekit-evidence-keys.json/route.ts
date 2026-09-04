import { evidenceJwks } from "@/lib/evidence/keys";

/** Public JWKS for Evidence Pack Ed25519 signatures. */
export async function GET() {
  return Response.json(evidenceJwks(), {
    headers: {
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
