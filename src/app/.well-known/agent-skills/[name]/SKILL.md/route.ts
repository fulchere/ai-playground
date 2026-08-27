import { getSkillBody } from "@/lib/discovery/agent-skills";

const HEADERS: HeadersInit = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

type Params = { params: Promise<{ name: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { name } = await params;
  const body = getSkillBody(name);
  if (!body) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(body, { status: 200, headers: HEADERS });
}
