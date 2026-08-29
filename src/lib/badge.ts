import sharp from "sharp";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type BadgeOutputType = "og" | "qr" | "screenshot" | "pdf";

export type BadgeConfig = {
  text: "Made with ForgeKit" | "Powered by ForgeKit";
  position: "bottom-right" | "bottom-center" | "footer";
  utmCampaign: BadgeOutputType;
  style: "minimal" | "logo-only";
};

export const DEFAULT_BADGE: BadgeConfig = {
  text: "Made with ForgeKit",
  position: "bottom-right",
  utmCampaign: "screenshot",
  style: "minimal",
};

export function badgeLandingUrl(type: BadgeOutputType): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
  return `${base}/badge/${type}?utm_source=badge&utm_medium=output&utm_campaign=${type}`;
}

export function watermarkMeta(): Record<string, string> {
  return { "X-ForgeKit-Watermark": "true" };
}

export function watermarkSvgLabel(
  text = "Made with ForgeKit",
): string {
  return `<text x="95%" y="97%" font-size="11" fill="rgba(128,128,128,0.65)" text-anchor="end" font-family="sans-serif">${text}</text>`;
}

export function watermarkHtmlFooter(): string {
  return `<div style="position:fixed;bottom:8px;right:12px;opacity:0.55;font-size:11px;font-family:sans-serif;color:#b8967a">Made with ForgeKit · useforgekit.dev</div>`;
}

export async function applyBadgeToPng(
  input: Buffer,
  config: BadgeConfig = DEFAULT_BADGE,
): Promise<Buffer> {
  const image = sharp(input);
  const meta = await image.metadata();
  const width = meta.width ?? 800;
  const height = meta.height ?? 600;
  const fontSize = Math.max(12, Math.round(width / 60));
  const padding = Math.round(fontSize * 0.8);
  const textWidth = config.text.length * fontSize * 0.55;
  const badgeWidth = Math.ceil(textWidth + padding * 2);
  const badgeHeight = Math.ceil(fontSize + padding * 1.5);

  const svg = `<svg width="${badgeWidth}" height="${badgeHeight}">
    <rect width="100%" height="100%" rx="4" fill="rgba(0,0,0,0.45)"/>
    <text x="${padding}" y="${badgeHeight - padding}" font-family="sans-serif" font-size="${fontSize}" fill="white">${config.text}</text>
  </svg>`;

  const left = width - badgeWidth - padding;
  const top = height - badgeHeight - padding;

  const composited = await image
    .composite([{ input: Buffer.from(svg), top, left }])
    .png()
    .toBuffer();

  return composited;
}

export async function applyBadgeToPdf(input: Buffer): Promise<Buffer> {
  const pdf = await PDFDocument.load(input);
  pdf.setProducer("ForgeKit");
  pdf.setCreator("ForgeKit PDF API");

  const pages = pdf.getPages();
  const lastPage = pages[pages.length - 1];
  if (lastPage) {
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const { width } = lastPage.getSize();
    const text = "Generated with ForgeKit · useforgekit.dev/pdf";
    lastPage.drawText(text, {
      x: width - font.widthOfTextAtSize(text, 9) - 24,
      y: 16,
      size: 9,
      font,
      color: rgb(0.55, 0.55, 0.55),
    });
  }

  return Buffer.from(await pdf.save());
}

export function injectHtmlFooter(html: string): string {
  const footer = watermarkHtmlFooter();
  if (html.includes("</body>")) {
    return html.replace("</body>", `${footer}</body>`);
  }
  return html + footer;
}
