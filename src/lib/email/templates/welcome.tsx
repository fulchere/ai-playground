import { Text } from "@react-email/components";
import { SIGNUP_CREDITS } from "@/lib/pricing";
import { BaseEmail } from "./base";

export function WelcomeEmail(props: { docsUrl: string; dashboardUrl: string }) {
  return (
    <BaseEmail
      preview="Your ForgeKit API key is ready"
      title="Welcome to ForgeKit"
      cta={{ label: "Open dashboard", href: props.dashboardUrl }}
    >
      <Text>Thanks for signing up. You get {SIGNUP_CREDITS.toLocaleString()} free credits to start — no card required.</Text>
      <Text>
        Your API key is ready in the dashboard. Try a screenshot or QR code in under a minute.
      </Text>
      <Text>
        Docs: <a href={props.docsUrl}>{props.docsUrl}</a>
      </Text>
    </BaseEmail>
  );
}
