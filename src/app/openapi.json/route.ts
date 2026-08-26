import { OPENAPI_SPEC } from "@/lib/openapi";

export async function GET() {
  return Response.json(OPENAPI_SPEC);
}
