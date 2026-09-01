import { render } from "@react-email/components";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { emailFrom, getResendClient, isEmailConfigured } from "./client";
import {
  buildUnsubscribeUrl,
  generateUnsubscribeToken,
  isMarketingSuppressed,
} from "./unsubscribe";
import { WelcomeEmail } from "./templates/welcome";
import { ActivationNudgeEmail } from "./templates/activation-nudge";
import { MilestoneEmail } from "./templates/milestone";
import { UseCaseInspirationEmail } from "./templates/use-case-inspiration";
import { UsageAlertEmail } from "./templates/usage-alert";
import { WinbackEmail } from "./templates/winback";
import { ExpansionVelocityEmail } from "./templates/expansion-velocity";
import { ExpansionVelocityFollowupEmail } from "./templates/expansion-velocity-followup";

export type EmailTemplate =
  | "welcome"
  | "activation-nudge"
  | "milestone"
  | "use-case-inspiration"
  | "usage-75"
  | "usage-90"
  | "usage-100"
  | "winback-miss-you"
  | "winback-key-active"
  | "winback-pro-features"
  | "winback-50-off"
  | "expansion-velocity"
  | "expansion-velocity-followup";

const MARKETING_TEMPLATES = new Set<EmailTemplate>([
  "activation-nudge",
  "use-case-inspiration",
  "winback-miss-you",
  "winback-key-active",
  "winback-pro-features",
  "winback-50-off",
  "expansion-velocity",
  "expansion-velocity-followup",
]);

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

async function renderTemplate(
  template: EmailTemplate,
  data: Record<string, unknown>,
  unsubscribeUrl?: string,
): Promise<{ subject: string; html: string }> {
  const dashboardUrl = `${APP_URL}/dashboard`;
  const billingUrl = `${APP_URL}/dashboard#billing`;
  const docsUrl = `${APP_URL}/docs`;

  switch (template) {
    case "welcome":
      return {
        subject: "Welcome to ForgeKit",
        html: await render(
          WelcomeEmail({ docsUrl, dashboardUrl }),
        ),
      };
    case "activation-nudge":
      return {
        subject: "Make your first API call",
        html: await render(
          ActivationNudgeEmail({ dashboardUrl, unsubscribeUrl }),
        ),
      };
    case "milestone":
      return {
        subject: "First API call. Nice work",
        html: await render(MilestoneEmail({ dashboardUrl })),
      };
    case "use-case-inspiration":
      return {
        subject: "Three ways teams use ForgeKit",
        html: await render(
          UseCaseInspirationEmail({ docsUrl, unsubscribeUrl }),
        ),
      };
    case "usage-75":
      return {
        subject: "200 credits remaining",
        html: await render(
          UsageAlertEmail({
            threshold: 200,
            creditsRemaining: Number(data.creditsRemaining ?? 200),
            billingUrl,
          }),
        ),
      };
    case "usage-90":
      return {
        subject: "50 credits remaining. Running low",
        html: await render(
          UsageAlertEmail({
            threshold: 50,
            creditsRemaining: Number(data.creditsRemaining ?? 50),
            billingUrl,
          }),
        ),
      };
    case "usage-100":
      return {
        subject: "Out of credits",
        html: await render(
          UsageAlertEmail({
            threshold: 0,
            creditsRemaining: Number(data.creditsRemaining ?? 0),
            billingUrl,
          }),
        ),
      };
    case "winback-miss-you":
      return {
        subject: "We miss you at ForgeKit",
        html: await render(
          WinbackEmail({
            variant: "miss-you",
            ctaUrl: dashboardUrl,
            unsubscribeUrl,
          }),
        ),
      };
    case "winback-key-active":
      return {
        subject: "Your API key is still active",
        html: await render(
          WinbackEmail({
            variant: "key-active",
            ctaUrl: dashboardUrl,
            unsubscribeUrl,
          }),
        ),
      };
    case "winback-pro-features":
      return {
        subject: "Your credits are waiting",
        html: await render(
          WinbackEmail({
            variant: "pro-features",
            ctaUrl: billingUrl,
            unsubscribeUrl,
          }),
        ),
      };
    case "winback-50-off":
      return {
        subject: "Top up and keep building",
        html: await render(
          WinbackEmail({
            variant: "50-off",
            ctaUrl: billingUrl,
            unsubscribeUrl,
          }),
        ),
      };
    case "expansion-velocity": {
      const campaign = "velocity_t0";
      return {
        subject: `You made ${Number(data.thisWeekCalls ?? 0).toLocaleString()} API calls this week`,
        html: await render(
          ExpansionVelocityEmail({
            thisWeekCalls: Number(data.thisWeekCalls ?? 0),
            lastWeekCalls: Number(data.lastWeekCalls ?? 0),
            wowPct: data.wowPct != null ? Number(data.wowPct) : null,
            topOperation:
              typeof data.topOperation === "string" ? data.topOperation : null,
            billingUrl: `${billingUrl}&utm_source=email&utm_campaign=${campaign}`,
            unsubscribeUrl,
          }),
        ),
      };
    }
    case "expansion-velocity-followup": {
      const campaign = "velocity_t3";
      return {
        subject: "Still scaling? Top up your balance",
        html: await render(
          ExpansionVelocityFollowupEmail({
            topOperation:
              typeof data.topOperation === "string" ? data.topOperation : null,
            billingUrl: `${billingUrl}&utm_source=email&utm_campaign=${campaign}`,
            unsubscribeUrl,
          }),
        ),
      };
    }
  }
}

export async function sendEmail(options: {
  userId: string;
  template: EmailTemplate;
  data?: Record<string, unknown>;
  skipDedup?: boolean;
}): Promise<{ sent: boolean; skipReason?: string }> {
  if (!isSupabaseServiceConfigured()) {
    return { sent: false, skipReason: "no_db" };
  }

  const supabase = createServiceClient();

  const isExpansionTemplate =
    options.template === "expansion-velocity" ||
    options.template === "expansion-velocity-followup";

  if (!options.skipDedup && !isExpansionTemplate) {
    const { data: existing } = await supabase
      .from("email_sends")
      .select("id")
      .eq("user_id", options.userId)
      .eq("template", options.template)
      .limit(1)
      .maybeSingle();
    if (existing) {
      return { sent: false, skipReason: "already_sent" };
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email")
    .eq("id", options.userId)
    .single();

  if (!profile?.email) {
    return { sent: false, skipReason: "no_email" };
  }

  if (MARKETING_TEMPLATES.has(options.template)) {
    if (await isMarketingSuppressed(options.userId, profile.email)) {
      await supabase.from("email_sends").insert({
        user_id: options.userId,
        template: options.template,
        skip_reason: "opted_out",
        metadata: options.data ?? {},
      });
      return { sent: false, skipReason: "opted_out" };
    }

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("email_sends")
      .select("id", { count: "exact", head: true })
      .eq("user_id", options.userId)
      .gte("sent_at", weekAgo)
      .in("template", [...MARKETING_TEMPLATES])
      .is("skip_reason", null);
    if ((count ?? 0) >= 2) {
      await supabase.from("email_sends").insert({
        user_id: options.userId,
        template: options.template,
        skip_reason: "frequency_cap",
        metadata: options.data ?? {},
      });
      return { sent: false, skipReason: "frequency_cap" };
    }
  }

  const token = generateUnsubscribeToken(options.userId);
  const unsubscribeUrl = token ? buildUnsubscribeUrl(token) : undefined;

  const { subject, html } = await renderTemplate(
    options.template,
    options.data ?? {},
    MARKETING_TEMPLATES.has(options.template) ? unsubscribeUrl : undefined,
  );

  if (!isEmailConfigured()) {
    await supabase.from("email_sends").insert({
      user_id: options.userId,
      template: options.template,
      skip_reason: "no_resend_key",
      metadata: options.data ?? {},
    });
    return { sent: false, skipReason: "no_resend_key" };
  }

  const resend = getResendClient()!;
  const headers: Record<string, string> = {};
  if (MARKETING_TEMPLATES.has(options.template) && unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }

  const result = await resend.emails.send({
    from: emailFrom(),
    to: profile.email,
    subject,
    html,
    headers: Object.keys(headers).length > 0 ? headers : undefined,
  });

  if (result.error) {
    return { sent: false, skipReason: result.error.message };
  }

  await supabase.from("email_sends").insert({
    user_id: options.userId,
    template: options.template,
    metadata: { ...options.data, resendId: result.data?.id },
  });

  return { sent: true };
}
