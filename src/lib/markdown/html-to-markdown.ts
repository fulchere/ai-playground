import * as cheerio from "cheerio";
import TurndownService from "turndown";

const MAX_HTML_BYTES = 2_097_152;

const STRIP_SELECTORS = [
  "header",
  "footer",
  "nav",
  "script",
  "style",
  "noscript",
  "template",
  "iframe",
  "svg",
].join(", ");

export type MarkdownConversion = {
  markdown: string;
  markdownTokens: number;
  originalTokens: number;
};

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

function yamlEscape(value: string): string {
  if (/[:#{}[\],&*?|>!%@`"'\n]/.test(value) || value.trim() !== value) {
    return JSON.stringify(value);
  }
  return value;
}

function metaContent(
  $: cheerio.CheerioAPI,
  name?: string,
  property?: string,
): string | undefined {
  if (name) {
    const el = $(`meta[name="${name}"]`).attr("content")?.trim();
    if (el) return el;
  }
  if (property) {
    const el = $(`meta[property="${property}"]`).attr("content")?.trim();
    if (el) return el;
  }
  return undefined;
}

function buildFrontmatter($: cheerio.CheerioAPI): string {
  const title =
    metaContent($, "title", "og:title") ??
    ($("title").first().text().trim() || undefined);
  const description = metaContent($, "description", "og:description");
  const image = metaContent($, undefined, "og:image");

  const fields: Array<[string, string]> = [];
  if (title) fields.push(["title", title]);
  if (description) fields.push(["description", description]);
  if (image) fields.push(["image", image]);
  if (fields.length === 0) return "";

  const lines = fields.map(([k, v]) => `${k}: ${yamlEscape(v)}`);
  return `---\n${lines.join("\n")}\n---\n\n`;
}

function extractJsonLd($: cheerio.CheerioAPI): unknown[] {
  const blocks: unknown[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).html()?.trim();
    if (!raw) return;
    try {
      blocks.push(JSON.parse(raw));
    } catch {
      // skip invalid JSON-LD
    }
  });
  return blocks;
}

function createTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
  });
  td.addRule("preserveCode", {
    filter: ["pre"],
    replacement(_content, node) {
      const el = node as HTMLElement;
      const code = el.querySelector?.("code");
      const text = (code?.textContent ?? el.textContent ?? "").replace(
        /\n$/,
        "",
      );
      const lang =
        code
          ?.getAttribute?.("class")
          ?.match(/language-([\w-]+)/)?.[1] ?? "";
      return `\n\n\`\`\`${lang}\n${text}\n\`\`\`\n\n`;
    },
  });
  return td;
}

/**
 * Convert an HTML document to agent-oriented markdown:
 * YAML frontmatter, chrome-stripped body, trailing JSON-LD fence.
 */
export function htmlToAgentMarkdown(html: string): MarkdownConversion {
  const originalTokens = estimateTokens(html);
  const $ = cheerio.load(html);

  const frontmatter = buildFrontmatter($);
  const jsonLd = extractJsonLd($);

  // Prefer <main>; fall back to body after stripping chrome
  let root = $("main").first();
  if (root.length === 0) {
    root = $("body");
  }

  root.find(STRIP_SELECTORS).remove();
  // Also strip any remaining ld+json scripts inside main
  root.find('script[type="application/ld+json"]').remove();

  const bodyHtml = root.html() ?? "";
  const turndown = createTurndown();
  let bodyMd = turndown.turndown(bodyHtml).trim();

  // Collapse excessive blank lines
  bodyMd = bodyMd.replace(/\n{3,}/g, "\n\n");

  let markdown = frontmatter + bodyMd;

  if (jsonLd.length > 0) {
    const serialized =
      jsonLd.length === 1
        ? JSON.stringify(jsonLd[0], null, "\t")
        : jsonLd.map((b) => JSON.stringify(b)).join("\n");
    markdown += `\n\n\`\`\`json\n${serialized}\n\`\`\`\n`;
  }

  if (!markdown.endsWith("\n")) {
    markdown += "\n";
  }

  return {
    markdown,
    markdownTokens: estimateTokens(markdown),
    originalTokens,
  };
}

export function isConvertibleHtml(
  contentType: string | null,
  byteLength: number,
): boolean {
  if (byteLength > MAX_HTML_BYTES) return false;
  if (!contentType) return false;
  const base = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  return base === "text/html" || base === "application/xhtml+xml";
}

export { MAX_HTML_BYTES, estimateTokens };
