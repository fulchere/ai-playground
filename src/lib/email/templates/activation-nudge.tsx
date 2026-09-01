import { Text } from "@react-email/components";
import { FREE_TIER_CREDITS } from "@/lib/pricing";
import { BaseEmail } from "./base";

export function ActivationNudgeEmail(props: {
  dashboardUrl: string;
  unsubscribeUrl?: string;
}) {
  return (
    <BaseEmail
      preview="Make your first API call in 60 seconds"
      title="Ready for your first API call?"
      cta={{ label: "Open dashboard", href: props.dashboardUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text>
        You signed up yesterday but haven&apos;t made an API call yet. Here&apos;s the fastest path:
      </Text>
      <Text>1. Create an API key in your dashboard</Text>
      <Text>2. Run a QR or OG image request from the docs playground</Text>
      <Text>Your {FREE_TIER_CREDITS.toLocaleString()} free credits are waiting.</Text>
    </BaseEmail>
  );
}
