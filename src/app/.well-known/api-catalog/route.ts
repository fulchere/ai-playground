import { APP_URL } from "@/lib/seo/constants";

const CONTENT_TYPE =
  'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"';

const LINK_HEADER = '</.well-known/api-catalog>; rel="api-catalog"';

function catalogBody(): string {
  return JSON.stringify({
    linkset: [
      {
        anchor: `${APP_URL}/api/v1`,
        "service-desc": [
          {
            href: `${APP_URL}/openapi.json`,
            type: "application/json",
          },
        ],
        "service-doc": [
          {
            href: `${APP_URL}/docs`,
            type: "text/html",
          },
        ],
        status: [
          {
            href: `${APP_URL}/api/health`,
            type: "application/json",
          },
        ],
      },
      {
        anchor: `${APP_URL}/mcp`,
        "service-desc": [
          {
            href: `${APP_URL}/.well-known/mcp/server-card.json`,
            type: "application/json",
          },
        ],
        "service-doc": [
          {
            href: `${APP_URL}/docs`,
            type: "text/html",
          },
        ],
      },
    ],
  });
}

function catalogHeaders(): HeadersInit {
  return {
    "Content-Type": CONTENT_TYPE,
    "Cache-Control": "public, max-age=3600",
    Link: LINK_HEADER,
  };
}

export async function GET() {
  return new Response(catalogBody(), {
    status: 200,
    headers: catalogHeaders(),
  });
}

export async function HEAD() {
  return new Response(null, {
    status: 200,
    headers: catalogHeaders(),
  });
}
