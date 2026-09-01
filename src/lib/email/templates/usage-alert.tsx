import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

export function UsageAlertEmail(props: {
  creditsRemaining: number;
  threshold: 200 | 50 | 0;
  billingUrl: string;
}) {
  const tone =
    props.threshold === 0
      ? "Out of credits"
      : props.threshold === 50
        ? "Running low"
        : "Heads up";

  const ctaLabel =
    props.threshold === 0 ? "Buy credits" : "Top up or enable auto-refill";

  return (
    <BaseEmail
      preview={`${props.creditsRemaining.toLocaleString()} credits remaining`}
      title={`${tone}: ${props.creditsRemaining.toLocaleString()} credits left`}
      cta={{ label: ctaLabel, href: props.billingUrl }}
    >
      <Text>
        You have {props.creditsRemaining.toLocaleString()} credits remaining in your
        ForgeKit account.
      </Text>
      {props.threshold === 0 ? (
        <Text>
          API calls will fail until you buy a credit pack or your free credits reset
          next month.
        </Text>
      ) : props.threshold <= 50 ? (
        <Text>
          Buy credits in the dashboard or enable auto-refill so you don&apos;t run out
          mid-workflow.
        </Text>
      ) : (
        <Text>
          Plenty of runway left — this is a friendly checkpoint before you need to top
          up.
        </Text>
      )}
    </BaseEmail>
  );
}
