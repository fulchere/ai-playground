import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

export function UsageAlertEmail(props: {
  threshold: 75 | 90 | 100;
  usagePercent: number;
  upgradeUrl: string;
}) {
  const tone =
    props.threshold === 100
      ? "Action required"
      : props.threshold === 90
        ? "Running low"
        : "Heads up";

  return (
    <BaseEmail
      preview={`${props.usagePercent}% of credits used`}
      title={`${tone}: ${props.usagePercent}% of credits used`}
      cta={{ label: "Upgrade plan", href: props.upgradeUrl }}
    >
      <Text>
        You&apos;ve used {props.usagePercent}% of your included credits this billing period.
      </Text>
      {props.threshold >= 90 ? (
        <Text>Upgrade to avoid interruptions, or enable overage billing on paid plans.</Text>
      ) : (
        <Text>Plenty of runway left — this is just a friendly checkpoint.</Text>
      )}
    </BaseEmail>
  );
}
