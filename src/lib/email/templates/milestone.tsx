import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

export function MilestoneEmail(props: { dashboardUrl: string }) {
  return (
    <BaseEmail
      preview="You made your first ForgeKit API call"
      title="First API call. Nice work"
      cta={{ label: "View usage", href: props.dashboardUrl }}
    >
      <Text>Your first API call succeeded. You&apos;re officially integrated.</Text>
      <Text>
        Next steps: try screenshot/PDF async jobs, link previews, or connect via MCP
        from your agent.
      </Text>
    </BaseEmail>
  );
}
