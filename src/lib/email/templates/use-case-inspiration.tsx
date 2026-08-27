import { Text } from "@react-email/components";
import { BaseEmail } from "./base";

export function UseCaseInspirationEmail(props: {
  docsUrl: string;
  unsubscribeUrl?: string;
}) {
  return (
    <BaseEmail
      preview="Three ways teams use ForgeKit"
      title="Popular use cases"
      cta={{ label: "Explore docs", href: props.docsUrl }}
      unsubscribeUrl={props.unsubscribeUrl}
    >
      <Text><strong>OG images on the fly</strong>: dynamic social cards for every page.</Text>
      <Text><strong>PDF reports</strong>: render invoices and exports from HTML or URLs.</Text>
      <Text><strong>QR codes</strong>: event tickets, product labels, and deep links.</Text>
    </BaseEmail>
  );
}
