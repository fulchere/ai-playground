import { getJob, mintJobDownloadUrl } from "@/lib/jobs";
import { withApiAuth } from "@/lib/api/middleware";
import { errors } from "@/lib/api/errors";

export const maxDuration = 180;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  return withApiAuth("pdf", async ({ auth }) => {
    const job = await getJob(id);
    if (!job) {
      return errors.notFound(`Job ${id} not found`);
    }

    if (job.userId && job.userId !== auth.userId) {
      return errors.unauthorized();
    }

    if (job.status !== "completed") {
      return errors.badRequest(`Job ${id} is not completed`);
    }

    const disposition =
      new URL(request.url).searchParams.get("disposition") === "inline"
        ? "inline"
        : "attachment";

    const url = await mintJobDownloadUrl(job, disposition);
    if (!url) {
      return errors.notFound("No downloadable asset for this job");
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: url,
        "Cache-Control": "private, no-store",
      },
    });
  })(request);
}
