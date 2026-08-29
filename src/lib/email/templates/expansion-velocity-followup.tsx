import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

const FEATURE_BY_OP: Record<string, string> = {
  screenshot: "priority screenshot queue and watermark-free outputs",
  pdf: "higher PDF throughput without watermarks",
  og: "watermark-free OG images at scale",
  qr: "bulk QR generation without badge overlays",
  linkPreview: "faster link preview caching on paid tiers",
};

export function ExpansionVelocityFollowupEmail(props: {
  topOperation: string | null;
  upgradeUrl: string;
  unsubscribeUrl?: string;
}) {
  const feature = props.topOperation
    ? FEATURE_BY_OP[props.topOperation] ??
      "watermark removal and 10× more monthly credits"
    : "watermark removal and 10× more monthly credits";

  return (
    <BaseEmail
      preview="Teams at your volume upgrade for a reason"
      title="Still scaling? Starter fits your pace"
      cta={{ label: "See Starter plans", href: props.upgradeUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text>
        Developers shipping with ForgeKit at your volume typically upgrade for{" "}
        {feature}.
      </Text>
      <Text>
        Starter is $19/mo - 2,500 credits, no watermarks, and room to grow
        without hitting free-tier limits mid-sprint.
      </Text>
    </BaseEmail>
  );
}
