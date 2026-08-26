const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

export function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ForgeKit",
    applicationCategory: "DeveloperApplication",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    url: APP_URL,
    description:
      "Developer utility APIs for screenshots, PDFs, OG images, QR codes, link previews, and JSON validation.",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
