import { NextResponse } from "next/server";
import { sendGscOpsAlert } from "@/lib/alerts/gsc-alerts";
import { isCronAuthorized } from "@/lib/cron/auth";
import { pingDeployIndexNow } from "@/lib/pseo/indexnow-deploy";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const indexNow = await pingDeployIndexNow();

    if (!indexNow.ok && indexNow.status && [403, 422].includes(indexNow.status)) {
      await sendGscOpsAlert({
        subject: "IndexNow config error",
        lines: [
          `Status: ${indexNow.status}`,
          `URLs: ${indexNow.urlCount}`,
          indexNow.error ?? "Check INDEXNOW_KEY and key file at /{key}.txt",
          "See docs/ops/bing-webmaster-indexnow-checklist.md",
        ],
      });
    }

    return NextResponse.json({ ok: indexNow.ok, indexNow });
  } catch (err) {
    const message = err instanceof Error ? err.message : "IndexNow cron failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
