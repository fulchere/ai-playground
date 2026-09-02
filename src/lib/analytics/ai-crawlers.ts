import { after } from "next/server";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { sanitizeVisitPath } from "@/lib/analytics/visits";

/** Server-side AI crawler visit log (client beacon never runs for bots). */
export function logAiCrawlerVisit(request: Request, pathname: string): void {
  if (!isSupabaseServiceConfigured()) return;

  const path = sanitizeVisitPath(pathname);
  if (!path) return;

  const ua = request.headers.get("user-agent");
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

  after(async () => {
    try {
      const supabase = createServiceClient();
      await supabase.from("site_visits").insert({
        visitor_id: `ai-crawler:${crypto.randomUUID()}`,
        path,
        user_agent: ua?.slice(0, 500) ?? null,
        client_ip: ip,
        device_type: "ai-crawler",
        referrer: request.headers.get("referer")?.slice(0, 500) ?? null,
      });
    } catch (err) {
      console.error("[analytics/ai-crawler]", err);
    }
  });
}
