import { getAgentSkillsIndex } from "@/lib/discovery/agent-skills";

const HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

export async function GET() {
  return Response.json(getAgentSkillsIndex(), { status: 200, headers: HEADERS });
}

export async function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}
