import { Text } from "@react-email/components";
import { CREDIT_PACKS } from "@/lib/pricing";
import { BaseEmail } from "./base";

const FEATURE_BY_OP: Record<string, string> = {
  screenshot: "priority screenshot queue and watermark-free outputs",
  pdf: "higher PDF throughput without watermarks",
  og: "watermark-free OG images at scale",
  qr: "bulk QR generation without badge overlays",
  linkPreview: "faster link preview caching on paid balance",
};

export function ExpansionVelocityFollowupEmail(props: {
  topOperation: string | null;
  billingUrl: string;
  unsubscribeUrl?: string;
}) {
  const feature = props.topOperation
    ? FEATURE_BY_OP[props.topOperation] ??
      "watermark removal and prepaid credit packs"
    : "watermark removal and prepaid credit packs";

  const mediumPack = CREDIT_PACKS.find((p) => p.id === "medium")!;

  return (
    <BaseEmail
      preview="Teams at your volume add credits for a reason"
      title="Still scaling? Top up your balance"
      cta={{ label: "Buy credits", href: props.billingUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text>
        Developers shipping with ForgeKit at your volume often add credits for{" "}
        {feature}.
      </Text>
      <Text>
        The ${mediumPack.priceUsd} pack includes {mediumPack.credits.toLocaleString()}{" "}
        credits — no subscription, no watermark, and auto-refill when you run low.
      </Text>
    </BaseEmail>
  );
}
