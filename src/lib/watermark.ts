/** Watermark metadata for free/starter tier outputs. */
export function watermarkMeta(): Record<string, string> {
  return { "X-ForgeKit-Watermark": "true" };
}

export function watermarkSvgLabel(): string {
  return `<text x="90%" y="95%" font-size="12" fill="rgba(128,128,128,0.6)" text-anchor="end" font-family="sans-serif">ForgeKit</text>`;
}

export function watermarkHtmlFooter(): string {
  return `<div style="position:fixed;bottom:8px;right:12px;opacity:0.5;font-size:11px;font-family:sans-serif;color:#888">ForgeKit</div>`;
}
