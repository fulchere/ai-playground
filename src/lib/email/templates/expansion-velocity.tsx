import { Text } from "@react-email/components";
import { CREDIT_PACKS } from "@/lib/pricing";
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
  billingUrl: string;
  unsubscribeUrl?: string;
}) {
  const wowLabel =
    props.wowPct != null && props.wowPct > 0
      ? ` (+${props.wowPct}% week over week)`
      : "";
  const hint = props.topOperation
    ? OPERATION_HINTS[props.topOperation] ?? props.topOperation
    : "API automation";

  const mediumPack = CREDIT_PACKS.find((p) => p.id === "medium")!;

  return (
    <BaseEmail
      preview={`${props.thisWeekCalls} API calls this week${wowLabel}`}
      title={`${props.thisWeekCalls.toLocaleString()} API calls this week`}
      cta={{ label: "Buy credits", href: props.billingUrl }}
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
        That kind of {hint} volume may need more credits — the ${mediumPack.priceUsd}{" "}
        pack gives you {mediumPack.credits.toLocaleString()} credits with no watermark
        and higher rate limits.
      </Text>
    </BaseEmail>
  );
}
