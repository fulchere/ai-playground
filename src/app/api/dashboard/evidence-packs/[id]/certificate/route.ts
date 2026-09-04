import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import {
  getEvidencePack,
  serveEvidenceCertificate,
} from "@/lib/evidence/serve";

export const maxDuration = 60;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const pack = await getEvidencePack(id);
  if (!pack) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (pack.userId && pack.userId !== auth.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return serveEvidenceCertificate(pack);
}
