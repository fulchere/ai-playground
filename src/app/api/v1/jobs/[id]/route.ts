import { getJob } from "@/lib/jobs";
import { errors } from "@/lib/api/errors";
import { authenticateApiKey, extractApiKey } from "@/lib/api/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const job = getJob(id);

  if (!job) {
    return errors.notFound(`Job ${id} not found`);
  }

  return Response.json({
    id: job.id,
    type: job.type,
    status: job.status,
    resultUrl: job.resultUrl,
    error: job.error,
    createdAt: job.createdAt,
  });
}
