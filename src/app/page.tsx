import { getCursorDeeplink } from "@/lib/discovery/mcp-install.server";
import { HeroSection } from "@/components/home/HeroSection";
import { ToolsGrid } from "@/components/home/ToolsGrid";
import { PricingSection } from "@/components/pricing/PricingSection";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "ForgeKit — MCP server for screenshots, PDFs, and OG images",
  description:
    "Remote MCP for Cursor and Claude Code. Screenshots, PDFs, OG images, and QR codes — pay per call with x402 USDC or use an API key.",
  path: "/",
});

export default function HomePage() {
  const cursorDeeplink = getCursorDeeplink();

  return (
    <>
      <HeroSection cursorDeeplink={cursorDeeplink} />
      <ToolsGrid />
      <PricingSection />
    </>
  );
}
