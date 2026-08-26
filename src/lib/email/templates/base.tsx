import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type BaseEmailProps = {
  preview: string;
  title: string;
  children: React.ReactNode;
  cta?: { label: string; href: string };
};

export function BaseEmail({ preview, title, children, cta }: BaseEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: "#18181b", fontFamily: "sans-serif" }}>
        <Container style={{ margin: "0 auto", padding: "32px 16px", maxWidth: "560px" }}>
          <Heading style={{ color: "#fafafa", fontSize: "22px" }}>{title}</Heading>
          <Section style={{ color: "#a1a1aa", fontSize: "15px", lineHeight: "1.6" }}>
            {children}
          </Section>
          {cta ? (
            <Button
              href={cta.href}
              style={{
                backgroundColor: "#ea580c",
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
            ForgeKit — utility APIs for developers
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
