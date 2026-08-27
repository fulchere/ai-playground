import { getJob } from "@/lib/jobs";
import { errors } from "@/lib/api/errors";

export const maxDuration = 60;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const job = await getJob(id);

  if (!job) {
    return errors.notFound(`Job ${id} not found`);
  }

  return Response.json(
    {
      id: job.id,
      type: job.type,
      status: job.status,
      resultUrl: job.resultUrl,
      contentType: job.contentType,
      error: job.error,
      createdAt: job.createdAt,
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}
