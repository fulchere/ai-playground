import type { DeclareDiscoveryExtensionInput } from "@x402/extensions/bazaar";
import type { OperationType } from "@/lib/pricing";

type DiscoveryMethod = "GET" | "POST";

const DISCOVERY: Partial<
  Record<OperationType, Partial<Record<DiscoveryMethod, DeclareDiscoveryExtensionInput>>>
> = {
  qr: {
    GET: {
      input: { data: "https://example.com", size: 256, format: "png" },
      inputSchema: {
        type: "object",
        properties: {
          data: { type: "string" },
          size: { type: "number" },
          format: { type: "string", enum: ["png", "svg"] },
        },
        required: ["data"],
      },
      output: { example: { contentType: "image/png", description: "QR code image" } },
    },
    POST: {
      bodyType: "json",
      input: { data: "https://example.com", size: 256 },
      inputSchema: {
        type: "object",
        properties: {
          data: { type: "string" },
          size: { type: "number" },
          format: { type: "string" },
        },
        required: ["data"],
      },
      output: { example: { contentType: "image/png", description: "QR code image" } },
    },
  },
  og: {
    GET: {
      input: { title: "Hello ForgeKit", description: "Utility APIs" },
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          template: { type: "string" },
        },
        required: ["title"],
      },
      output: { example: { contentType: "image/png", description: "OG image" } },
    },
    POST: {
      bodyType: "json",
      input: { title: "Hello ForgeKit", description: "Utility APIs" },
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          template: { type: "string" },
        },
        required: ["title"],
      },
      output: { example: { contentType: "image/png", description: "OG image" } },
    },
  },
  linkPreview: {
    GET: {
      input: { url: "https://useforgekit.dev" },
      inputSchema: {
        type: "object",
        properties: { url: { type: "string" } },
        required: ["url"],
      },
      output: {
        example: { title: "ForgeKit", description: "Developer utility APIs" },
      },
    },
    POST: {
      bodyType: "json",
      input: { url: "https://useforgekit.dev" },
      inputSchema: {
        type: "object",
        properties: { url: { type: "string" } },
        required: ["url"],
      },
      output: {
        example: { title: "ForgeKit", description: "Developer utility APIs" },
      },
    },
  },
  jsonValidate: {
    POST: {
      bodyType: "json",
      input: { json: { ok: true } },
      inputSchema: {
        type: "object",
        properties: {
          json: { type: "object" },
          schema: { type: "object" },
        },
        required: ["json"],
      },
      output: { example: { valid: true } },
    },
  },
  screenshot: {
    POST: {
      bodyType: "json",
      input: { url: "https://example.com", fullPage: true },
      inputSchema: {
        type: "object",
        properties: {
          url: { type: "string" },
          html: { type: "string" },
          fullPage: { type: "boolean" },
        },
      },
      output: {
        example: {
          jobId: "abc123",
          status: "completed",
          poll: "/api/v1/jobs/abc123",
          format: "png",
          width: 1280,
          height: 720,
          url: "https://cdn.useforgekit.dev/screenshots/abc123.png",
        },
      },
    },
  },
  pdf: {
    POST: {
      bodyType: "json",
      input: { url: "https://example.com", format: "A4" },
      inputSchema: {
        type: "object",
        properties: {
          url: { type: "string" },
          html: { type: "string" },
          format: { type: "string" },
        },
      },
      output: {
        example: {
          jobId: "pdf123",
          status: "processing",
          poll: "/api/v1/jobs/pdf123",
          format: "A4",
          pages: 3,
        },
      },
    },
  },
  evidencePack: {
    POST: {
      bodyType: "json",
      input: {
        url: "https://example.com",
        pack_type: "standard",
        retention_days: 30,
      },
      inputSchema: {
        type: "object",
        properties: {
          url: { type: "string" },
          pack_type: { type: "string" },
          retention_days: { type: "number" },
          full_page: { type: "boolean" },
        },
        required: ["url"],
      },
      output: {
        example: {
          id: "aep_01H",
          status: "pending",
          poll: "/api/v1/evidence-packs/aep_01H",
          credits_charged: 10,
          disclaimer:
            "Tamper-evident capture package. Not a legal opinion, affidavit, or guarantee of admissibility.",
        },
      },
    },
  },
  shipPack: {
    POST: {
      bodyType: "json",
      input: { name: "My App", url: "https://example.com" },
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          url: { type: "string" },
          description: { type: "string" },
        },
        required: ["name", "url"],
      },
      output: {
        example: {
          robotsTxt: "User-agent: *\\nAllow: /",
          sitemapXml: "<?xml version='1.0'?>...",
          llmsTxt: "# My App\\n> Description",
          aiTxt: "# AI access policy",
          webManifest: { name: "My App", display: "standalone" },
          faviconHints: ["Place icon at /icon.svg"],
        },
      },
    },
  },
  shipVerify: {
    POST: {
      bodyType: "json",
      input: { url: "https://example.com" },
      inputSchema: {
        type: "object",
        properties: { url: { type: "string" } },
        required: ["url"],
      },
      output: {
        example: {
          url: "https://example.com",
          score: 85,
          grade: "B",
          checks: [
            { id: "title", pass: true, message: "Found <title>" },
            { id: "og_title", pass: true, message: "og:title present" },
          ],
        },
      },
    },
  },
  shipBundle: {
    POST: {
      bodyType: "json",
      input: { name: "My App", url: "https://example.com" },
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          url: { type: "string" },
          description: { type: "string" },
        },
        required: ["name", "url"],
      },
      output: {
        example: {
          pack: { robotsTxt: "User-agent: *", llmsTxt: "# My App" },
          liveAudit: { score: 72, grade: "C" },
          certificate: { contentType: "image/png", dataUri: "data:image/png;base64,..." },
          meta: { note: "pack is generated-not-deployed" },
        },
      },
    },
  },
  shipBundlePremium: {
    POST: {
      bodyType: "json",
      input: { name: "My App", url: "https://example.com" },
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          url: { type: "string" },
        },
        required: ["name", "url"],
      },
      output: {
        example: {
          pack: { robotsTxt: "User-agent: *" },
          liveAudit: { score: 72, grade: "C" },
          screenshotJob: { jobId: "job123", status: "processing", poll: "/api/v1/jobs/job123" },
        },
      },
    },
  },
  moneyAllocate: {
    POST: {
      bodyType: "json",
      input: { total: "100.00", weights: [1, 2, 1] },
      inputSchema: {
        type: "object",
        properties: {
          total: { type: "string" },
          weights: { type: "array", items: { type: "number" } },
        },
        required: ["total", "weights"],
      },
      output: { example: { parts: ["25.00", "50.00", "25.00"] } },
    },
  },
  businessDays: {
    POST: {
      bodyType: "json",
      input: { start: "2026-01-02", n: 5, country: "US" },
      inputSchema: {
        type: "object",
        properties: {
          start: { type: "string" },
          n: { type: "number" },
          end: { type: "string" },
          country: { type: "string" },
        },
        required: ["start"],
      },
      output: { example: { result: "2026-01-09" } },
    },
  },
  qrDecode: {
    POST: {
      bodyType: "json",
      input: { imageUrl: "https://example.com/qr.png" },
      inputSchema: {
        type: "object",
        properties: {
          imageBase64: { type: "string" },
          imageUrl: { type: "string" },
        },
      },
      output: { example: { data: "https://example.com" } },
    },
  },
};

export function getRouteDiscovery(
  operation: OperationType,
  method: DiscoveryMethod,
): DeclareDiscoveryExtensionInput | undefined {
  return DISCOVERY[operation]?.[method];
}
