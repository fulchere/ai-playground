import { errors } from "@/lib/api/errors";
import { withApiAuth } from "@/lib/api/middleware";
import {
  assertPackOwner,
  getEvidencePack,
  serveEvidenceCertificate,
} from "@/lib/evidence/serve";

export const maxDuration = 60;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  return withApiAuth("evidencePack", async ({ auth }) => {
    const pack = await getEvidencePack(id);
    if (!pack) return errors.notFound("Evidence pack not found");
    const denied = assertPackOwner(pack, auth.userId);
    if (denied) return denied;
    return serveEvidenceCertificate(pack);
  })(request);
}
