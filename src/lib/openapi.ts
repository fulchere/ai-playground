export const OPENAPI_SPEC = {
  openapi: "3.1.0",
  info: {
    title: "ForgeKit API",
    version: "1.0.0",
    description:
      "Developer utility APIs for screenshots, PDFs, OG images, QR codes, link previews, and JSON validation.",
  },
  servers: [{ url: "https://forgekit.dev/api/v1" }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", description: "API key (fk_live_...)" },
    },
  },
  paths: {
    "/screenshot": {
      post: {
        summary: "Capture screenshot (async)",
        responses: { "202": { description: "Job created" } },
      },
    },
    "/pdf": {
      post: {
        summary: "Generate PDF (async)",
        responses: { "202": { description: "Job created" } },
      },
    },
    "/og": {
      get: { summary: "Generate OG image" },
      post: { summary: "Generate OG image" },
    },
    "/qr": {
      get: { summary: "Generate QR code" },
      post: { summary: "Generate QR code" },
    },
    "/link-preview": {
      get: { summary: "Extract link metadata" },
      post: { summary: "Extract link metadata" },
    },
    "/json/validate": {
      post: { summary: "Validate JSON against schema" },
    },
    "/jobs/{id}": {
      get: { summary: "Poll async job status" },
    },
  },
} as const;
