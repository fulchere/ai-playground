import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

export function WelcomeEmail(props: { docsUrl: string; dashboardUrl: string }) {
  return (
    <BaseEmail
      preview="Your ForgeKit API key is one click away"
      title="Welcome to ForgeKit"
      cta={{ label: "Create your API key", href: props.dashboardUrl }}
    >
      <Text>Thanks for signing up. You get 250 free credits every month — no card required.</Text>
      <Text>
        Create an API key in your dashboard, then try a screenshot or QR code in under a minute.
      </Text>
      <Text>
        Docs: <a href={props.docsUrl}>{props.docsUrl}</a>
      </Text>
    </BaseEmail>
  );
}
