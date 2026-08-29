import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type BaseEmailProps = {
  preview: string;
  title: string;
  children: React.ReactNode;
  cta?: { label: string; href: string };
  unsubscribeUrl?: string;
};

const POSTAL_ADDRESS = "ForgeKit, San Francisco, CA 94107";

export function BaseEmail({
  preview,
  title,
  children,
  cta,
  unsubscribeUrl,
}: BaseEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: "#140400", fontFamily: "sans-serif" }}>
        <Container style={{ margin: "0 auto", padding: "32px 16px", maxWidth: "560px" }}>
          <Heading style={{ color: "#fffbf5", fontSize: "22px" }}>{title}</Heading>
          <Section style={{ color: "#b8967a", fontSize: "15px", lineHeight: "1.6" }}>
            {children}
          </Section>
          {cta ? (
            <Button
              href={cta.href}
              style={{
                backgroundColor: "#d93e00",
                color: "#fff",
                padding: "12px 20px",
                borderRadius: "6px",
                marginTop: "24px",
              }}
            >
              {cta.label}
            </Button>
          ) : null}
          <Text style={{ color: "#71717a", fontSize: "12px", marginTop: "32px" }}>
            {POSTAL_ADDRESS}
          </Text>
          {unsubscribeUrl ? (
            <Text style={{ color: "#71717a", fontSize: "12px", marginTop: "8px" }}>
              <Link href={unsubscribeUrl} style={{ color: "#71717a" }}>
                Unsubscribe from marketing emails
              </Link>
            </Text>
          ) : null}
        </Container>
      </Body>
    </Html>
  );
}
