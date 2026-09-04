import { z } from "zod";
import { APP_URL } from "./constants";

const breadcrumbItemSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

export function breadcrumbList(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${APP_URL}${item.path}`,
    })),
  };
}

export function webApplication(input: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: input.name,
    description: input.description,
    url: `${APP_URL}${input.path}`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function webPage(input: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.name,
    description: input.description,
    url: `${APP_URL}${input.path}`,
  };
}

export function article(input: {
  headline: string;
  description: string;
  path: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: `${APP_URL}${input.path}`,
    dateModified: input.dateModified,
    author: { "@type": "Organization", name: "ForgeKit" },
    publisher: { "@type": "Organization", name: "ForgeKit" },
  };
}

export function howTo(input: {
  name: string;
  description: string;
  path: string;
  steps: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: input.name,
    description: input.description,
    url: `${APP_URL}${input.path}`,
    step: input.steps.map((text, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text,
    })),
  };
}

export function faqPage(
  faqs: Array<{ question: string; answer: string }>,
  path: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
    url: `${APP_URL}${path}`,
  };
}

export function comparisonPage(input: {
  title: string;
  description: string;
  path: string;
  competitors: Array<{ name: string; url?: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.title,
    description: input.description,
    url: `${APP_URL}${input.path}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: input.competitors.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "SoftwareApplication",
          name: c.name,
          ...(c.url ? { url: c.url } : {}),
        },
      })),
    },
  };
}

export function organization(input?: { sameAs?: string[] }) {
  return {
    "@type": "Organization",
    "@id": `${APP_URL}/#organization`,
    name: "ForgeKit",
    url: APP_URL,
    logo: `${APP_URL}/icon.png`,
    ...(input?.sameAs?.length ? { sameAs: input.sameAs } : {}),
  };
}

export function softwareApplication() {
  return {
    "@type": "SoftwareApplication",
    "@id": `${APP_URL}/#app`,
    name: "ForgeKit",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    url: APP_URL,
    description:
      "Developer utility APIs for screenshots, PDFs, OG images, QR codes, link previews, and JSON validation.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": `${APP_URL}/#organization` },
  };
}

export function siteGraph(options?: { sameAs?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization(options),
      {
        "@type": "WebSite",
        "@id": `${APP_URL}/#website`,
        url: APP_URL,
        name: "ForgeKit",
        publisher: { "@id": `${APP_URL}/#organization` },
      },
      softwareApplication(),
    ],
  };
}

export function organizationLegacy() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ForgeKit",
    url: APP_URL,
    logo: `${APP_URL}/icon.png`,
  };
}

export function apiReferenceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "APIReference",
    name: "ForgeKit API",
    description: "Developer utility APIs for screenshots, PDFs, OG images, QR codes, and more.",
    url: `${APP_URL}/docs`,
    provider: organizationLegacy(),
  };
}

/** Google Dataset Search requires description between 50 and 5000 characters. */
export function benchmarkDatasetDescription(corpusVersion: string): string {
  return `Screenshot API latency benchmark measuring P50 and P95 end-to-end response times on frozen corpus ${corpusVersion}.`;
}

export function benchmarkDatasetSchema(input: {
  name: string;
  description: string;
  path: string;
  dateModified: string;
  corpusVersion: string;
  variables: Array<{
    name: string;
    description: string;
    unitText: string;
  }>;
  distributions: Array<{
    propertyID: string;
    name: string;
    value: number;
    unitText: string;
  }>;
}) {
  const { description } = input;
  if (description.length < 50 || description.length > 5000) {
    throw new Error(
      `Dataset description must be 50–5000 characters (got ${description.length})`,
    );
  }

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: input.name,
    description,
    url: `${APP_URL}${input.path}`,
    dateModified: input.dateModified,
    creator: { "@type": "Organization", name: "ForgeKit" },
    license:
      "https://github.com/forgekit/ai-playground/blob/main/packages/screenshot-benchmark/LICENSE",
    isAccessibleForFree: true,
    measurementTechnique:
      "Automated screenshot API latency via open-source harness",
    variableMeasured: input.variables.map((v) => ({
      "@type": "PropertyValue",
      name: v.name,
      description: v.description,
      unitText: v.unitText,
    })),
    distribution: input.distributions.map((d) => ({
      "@type": "DataDownload",
      contentUrl: `${APP_URL}/benchmarks/methodology#${d.propertyID}`,
      encodingFormat: "application/json",
      name: d.name,
      ...(d.value != null ? { contentSize: String(d.value) } : {}),
    })),
  };
}

export function jsonLdScript(data: Record<string, unknown> | Record<string, unknown>[]) {
  return JSON.stringify(Array.isArray(data) ? data : data);
}

export const breadcrumbItem = breadcrumbItemSchema;
