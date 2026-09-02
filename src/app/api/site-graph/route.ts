import { NextResponse } from "next/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function GET() {
  const path = join(process.cwd(), "data/site-graph/graph.json");
  const body = readFileSync(path, "utf8");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300",
    },
  });
}
