import { errors } from "@/lib/api/errors";
import { withApiAuth } from "@/lib/api/middleware";
import { isR2Configured, presignedGetUrl } from "@/lib/storage/r2";

export const maxDuration = 60;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ hash: string }> },
) {
  const { hash } = await params;

  return withApiAuth("pdf", async () => {
    if (!isR2Configured()) {
      return errors.internal("R2 not configured");
    }

    const url = new URL(request.url);
    const disposition =
      url.searchParams.get("disposition") === "inline" ? "inline" : "attachment";
    const tenant = url.searchParams.get("tenant") ?? "public";
    const r2Key = `pdfs/${tenant}/${hash}.pdf`;

    const signed = await presignedGetUrl(r2Key, {
      expiresIn: 60,
      contentType: "application/pdf",
      contentDisposition: `${disposition}; filename="${hash}.pdf"`,
    });

    return new Response(null, {
      status: 302,
      headers: {
        Location: signed,
        "Cache-Control": "private, no-store",
      },
    });
  })(request);
}
