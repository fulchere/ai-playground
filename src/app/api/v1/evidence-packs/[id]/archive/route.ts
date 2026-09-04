import { errors } from "@/lib/api/errors";
import { withApiAuth } from "@/lib/api/middleware";
import {
  getEvidencePack,
  memoryGetFile,
  presignEvidenceKey,
  readEvidenceObject,
} from "@/lib/evidence/store";

export const maxDuration = 60;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  return withApiAuth("evidencePack", async ({ auth }) => {
    const pack = await getEvidencePack(id);
    if (!pack) return errors.notFound("Evidence pack not found");
    if (pack.userId && pack.userId !== auth.userId) {
      return errors.unauthorized();
    }
    if (pack.status !== "completed" || !pack.r2Prefix) {
      return errors.badRequest("Pack is not ready");
    }

    const key = `${pack.r2Prefix}/archive.zip`;
    const mem = memoryGetFile(key);
    if (mem) {
      return new Response(new Uint8Array(mem), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${id}.zip"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    const signed = await presignEvidenceKey(key);
    if (signed) {
      return new Response(null, {
        status: 302,
        headers: { Location: signed, "Cache-Control": "private, no-store" },
      });
    }

    const buf = await readEvidenceObject(key);
    if (!buf) return errors.notFound("Archive not found");
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${id}.zip"`,
        "Cache-Control": "private, no-store",
      },
    });
  })(request);
}
