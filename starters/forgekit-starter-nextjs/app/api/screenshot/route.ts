import { NextResponse } from "next/server";

const API_URL = process.env.FORGEKIT_API_URL ?? "https://useforgekit.dev";
const API_KEY = process.env.FORGEKIT_API_KEY;

async function pollJob(jobId: string): Promise<string> {
  for (let i = 0; i < 30; i++) {
    const res = await fetch(`${API_URL}/api/v1/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const data = (await res.json()) as { status: string; resultUrl?: string };
    if (data.status === "completed" && data.resultUrl) return data.resultUrl;
    if (data.status === "failed") throw new Error("Screenshot job failed");
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error("Screenshot job timed out");
}

export async function POST(request: Request) {
  if (!API_KEY) {
    return NextResponse.json({ error: "FORGEKIT_API_KEY not set" }, { status: 500 });
  }

  const { url } = (await request.json()) as { url?: string };
  if (!url) {
    return NextResponse.json({ error: "url required" }, { status: 400 });
  }

  const create = await fetch(`${API_URL}/api/v1/screenshot`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });

  if (!create.ok) {
    return NextResponse.json(await create.json(), { status: create.status });
  }

  const { jobId } = (await create.json()) as { jobId: string };
  const resultUrl = await pollJob(jobId);
  return NextResponse.json({ jobId, resultUrl });
}
