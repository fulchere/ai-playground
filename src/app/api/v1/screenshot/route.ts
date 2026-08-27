import { withApiAuth } from "@/lib/api/middleware";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { createJob } from "@/lib/jobs";
import { screenshotSchema } from "@/lib/schemas/api";
import { assertSafeUrl } from "@/lib/ssrf";
import { watermarkMeta } from "@/lib/watermark";

export const maxDuration = 60;

export const POST = withApiAuth("screenshot", async ({ auth, request }) => {
  const body = await request.json();
  const parsed = screenshotSchema.safeParse(body);
  if (!parsed.success) {
    return errors.badRequest(parsed.error.message);
  }

  try {
    assertSafeUrl(parsed.data.url);
  } catch (e) {
    return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
  }

  const usage = await recordUsage(
    auth,
    "screenshot",
    1,
    request.headers.get("idempotency-key") ?? undefined,
  );
  if (!usage.ok) return errors.quotaExceeded();

  const job = createJob("screenshot", {
    ...parsed.data,
    watermark: auth.watermark,
  });

  const headers: Record<string, string> = {
    Location: `/api/v1/jobs/${job.id}`,
    "X-Job-Id": job.id,
  };
  if (auth.watermark) Object.assign(headers, watermarkMeta());

  return new Response(
    JSON.stringify({ jobId: job.id, status: job.status, poll: `/api/v1/jobs/${job.id}` }),
    {
      status: 202,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store",
        ...headers,
      },
    },
  );
});
