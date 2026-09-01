import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

export function WinbackEmail(props: {
  variant: "miss-you" | "key-active" | "pro-features" | "50-off";
  ctaUrl: string;
  unsubscribeUrl?: string;
}) {
  const titles = {
    "miss-you": "We miss you at ForgeKit",
    "key-active": "Your API key is still active",
    "pro-features": "Your credits are waiting",
    "50-off": "Top up and keep building",
  };

  const bodies = {
    "miss-you":
      "It's been a couple weeks since your last API call. Your starter credits are still available — pick up where you left off.",
    "key-active":
      "Your keys still work. Run a quick QR or screenshot to see what's new.",
    "pro-features":
      "You still have free starter credits. Buy a pack anytime for watermark-free outputs and higher rate limits.",
    "50-off":
      "Add credits in the dashboard to keep shipping without interruption.",
  };

  const ctaLabels = {
    "miss-you": "Open dashboard",
    "key-active": "Open dashboard",
    "pro-features": "Buy credits",
    "50-off": "Buy credits",
  };

  return (
    <BaseEmail
      preview={titles[props.variant]}
      title={titles[props.variant]}
      cta={{ label: ctaLabels[props.variant], href: props.ctaUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text>{bodies[props.variant]}</Text>
    </BaseEmail>
  );
}
