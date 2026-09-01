import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

const OPERATION_HINTS: Record<string, string> = {
  screenshot: "screenshot automation",
  pdf: "PDF generation",
  og: "OG image previews",
  qr: "QR code generation",
  linkPreview: "link previews",
};

export function ExpansionVelocityEmail(props: {
  thisWeekCalls: number;
  lastWeekCalls: number;
  wowPct: number | null;
  topOperation: string | null;
  upgradeUrl: string;
  unsubscribeUrl?: string;
}) {
  const wowLabel =
    props.wowPct != null && props.wowPct > 0
      ? ` (+${props.wowPct}% week over week)`
      : "";
  const hint = props.topOperation
    ? OPERATION_HINTS[props.topOperation] ?? props.topOperation
    : "API automation";

  return (
    <BaseEmail
      preview={`${props.thisWeekCalls} API calls this week${wowLabel}`}
      title={`${props.thisWeekCalls.toLocaleString()} API calls this week`}
      cta={{ label: "Upgrade to Starter", href: props.upgradeUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text>
        You made <strong>{props.thisWeekCalls.toLocaleString()}</strong> API calls
        this week
        {props.lastWeekCalls > 0 ? (
          <>
            {" "}
            vs {props.lastWeekCalls.toLocaleString()} last week{wowLabel}.
          </>
        ) : (
          "."
        )}
      </Text>
      <Text>
        That kind of {hint} volume may fit a paid tier — Starter ($19/mo) includes 2,000 credits and
        higher rate limits. Watermark-free outputs start on Build ($49/mo).
      </Text>
    </BaseEmail>
  );
}
