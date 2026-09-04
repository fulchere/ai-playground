import { X402_PRICES } from "@/lib/x402/prices";

export const OPENAPI_SPEC = {
  openapi: "3.1.0",
  info: {
    title: "ForgeKit API",
    version: "1.1.0",
    description:
      "Curated agent media + shipping utilities. Dual billing: API key credits or x402 USDC.",
  },
  servers: [{ url: "https://useforgekit.dev/api/v1" }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        description: "API key (fk_live_... or pk_live_... for embeds). Omit for x402.",
      },
    },
    schemas: {
      QuotaExceeded: {
        type: "object",
        properties: {
          code: { type: "string", example: "QUOTA_EXCEEDED" },
          usagePercent: { type: "integer" },
          upgradeUrl: { type: "string" },
        },
      },
      JobCreated: {
        type: "object",
        properties: {
          jobId: { type: "string" },
          status: { type: "string", enum: ["pending", "processing"] },
          poll: { type: "string" },
        },
      },
      QrRequest: {
        type: "object",
        required: ["data"],
        properties: {
          data: { type: "string" },
          size: { type: "integer", default: 256 },
          format: { type: "string", enum: ["png", "svg"] },
        },
      },
      OgRequest: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          template: { type: "string", enum: ["default", "gradient", "minimal"] },
        },
      },
      ScreenshotRequest: {
        type: "object",
        properties: {
          url: { type: "string", format: "uri" },
          html: { type: "string", description: "Raw HTML body (HTML → image)" },
          fullPage: { type: "boolean", default: false },
          blockCookieBanners: { type: "boolean", default: false },
          blockAds: { type: "boolean", default: false },
          maxHeight: { type: "integer" },
          selector: { type: "string" },
          device: { type: "string", enum: ["desktop", "iphone-15", "pixel-7"] },
          format: { type: "string", enum: ["png", "jpeg", "webp"] },
        },
      },
    },
  },
  paths: {
    "/screenshot": {
      post: {
        summary: "Capture screenshot from URL or HTML (async)",
        description: `x402 ${X402_PRICES.screenshot} or API key credits`,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ScreenshotRequest" },
            },
          },
        },
        responses: {
          "202": {
            description: "Job created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/JobCreated" },
              },
            },
          },
          "402": { description: "Payment required (x402)" },
          "429": {
            description: "Quota exceeded",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/QuotaExceeded" },
              },
            },
          },
        },
      },
    },
    "/pdf": {
      post: {
        summary: "Generate PDF from URL or HTML (async)",
        description: `x402 ${X402_PRICES.pdf} or API key credits`,
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  url: { type: "string", format: "uri" },
                  html: { type: "string" },
                  format: { type: "string", enum: ["A4", "Letter"] },
                  blockCookieBanners: { type: "boolean" },
                  blockAds: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "202": { description: "Job created" },
          "402": { description: "Payment required (x402)" },
          "429": { description: "Quota exceeded" },
        },
      },
    },
    "/evidence-packs": {
      get: {
        summary: "List Evidence Packs for the API key owner",
        description:
          "Free listing (no credit charge). Returns recent packs with verify and download links.",
        parameters: [
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
          },
          {
            name: "before",
            in: "query",
            description: "created_at cursor (exclusive) for pagination",
            schema: { type: "string", format: "date-time" },
          },
          {
            name: "status",
            in: "query",
            schema: {
              type: "string",
              enum: ["pending", "processing", "completed", "failed"],
            },
          },
        ],
        responses: {
          "200": { description: "Pack list" },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        summary: "Create tamper-evident Evidence Pack (async)",
        description: `Tamper-evident URL capture with hashes + RFC 3161 timestamp. Not an affidavit. x402 ${X402_PRICES.evidencePack} or 10 API credits.`,
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["url"],
                properties: {
                  url: { type: "string", format: "uri" },
                  pack_type: { type: "string", enum: ["standard", "map"] },
                  retention_days: {
                    type: "integer",
                    enum: [7, 30, 90, 365, 2555],
                  },
                  full_page: { type: "boolean" },
                  webhook_url: { type: "string", format: "uri" },
                },
              },
            },
          },
        },
        responses: {
          "202": { description: "Pack accepted" },
          "402": { description: "Payment required (x402)" },
          "429": { description: "Quota exceeded" },
        },
      },
    },
    "/og": {
      get: {
        summary: "Generate OG image",
        description: `x402 ${X402_PRICES.og}`,
        parameters: [
          { name: "title", in: "query", schema: { type: "string" } },
          { name: "description", in: "query", schema: { type: "string" } },
        ],
        responses: { "200": { description: "PNG image" }, "402": { description: "x402" } },
      },
      post: {
        summary: "Generate OG image",
        description: `x402 ${X402_PRICES.og}`,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OgRequest" },
            },
          },
        },
        responses: { "200": { description: "PNG image" }, "402": { description: "x402" } },
      },
    },
    "/qr": {
      get: {
        summary: "Generate QR code",
        description: `x402 ${X402_PRICES.qr}`,
        parameters: [
          { name: "data", in: "query", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "PNG or SVG" }, "402": { description: "x402" } },
      },
      post: {
        summary: "Generate QR code",
        description: `x402 ${X402_PRICES.qr}`,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/QrRequest" },
            },
          },
        },
        responses: { "200": { description: "PNG or SVG" }, "402": { description: "x402" } },
      },
    },
    "/qr/decode": {
      post: {
        summary: "Decode QR from image",
        description: `x402 ${X402_PRICES.qrDecode}`,
        responses: { "200": { description: "Decoded payload JSON" }, "402": { description: "x402" } },
      },
    },
    "/link-preview": {
      get: { summary: "Extract link metadata", description: `x402 ${X402_PRICES.linkPreview}` },
      post: { summary: "Extract link metadata", description: `x402 ${X402_PRICES.linkPreview}` },
    },
    "/json/validate": {
      post: {
        summary: "Validate JSON against schema",
        description: `x402 ${X402_PRICES.jsonValidate}`,
      },
    },
    "/ship-pack": {
      post: {
        summary: "Generate agent discovery file pack",
        description: `robots.txt, sitemap, llms.txt, ai.txt, web manifest - x402 ${X402_PRICES.shipPack}`,
      },
    },
    "/ship-verify": {
      post: {
        summary: "Post-ship verification gate",
        description: `OG/robots/llms/SEO checklist scored JSON - x402 ${X402_PRICES.shipVerify}`,
      },
    },
    "/compute/money/allocate": {
      post: {
        summary: "Exact money split (largest remainder)",
        description: `x402 ${X402_PRICES.moneyAllocate}`,
      },
    },
    "/compute/business-days": {
      post: {
        summary: "Add or count business days",
        description: `x402 ${X402_PRICES.businessDays}`,
      },
    },
    "/jobs/{id}": {
      get: { summary: "Poll async job status" },
    },
    "/results": {
      post: { summary: "Create shareable playground result URL" },
    },
  },
} as const;
