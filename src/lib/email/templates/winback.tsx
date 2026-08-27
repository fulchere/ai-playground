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
    "pro-features": "What you had on Pro",
    "50-off": "50% off to come back",
  };

  const bodies = {
    "miss-you": "It's been a couple weeks since your last API call. Your credits reset monthly. Pick up where you left off.",
    "key-active": "Your keys still work. Run a quick QR or screenshot to see what's new.",
    "pro-features": "Since downgrading, watermark-free outputs and higher rate limits aren't available. Upgrade anytime.",
    "50-off": "We'd love to have you back. Use this offer for 50% off your first month when you resubscribe.",
  };

  return (
    <BaseEmail
      preview={titles[props.variant]}
      title={titles[props.variant]}
      cta={{ label: "Open dashboard", href: props.ctaUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text>{bodies[props.variant]}</Text>
    </BaseEmail>
  );
}
