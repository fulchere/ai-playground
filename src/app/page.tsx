import { getCursorDeeplink } from "@/lib/discovery/mcp-install.server";
import { HeroSection } from "@/components/home/HeroSection";
import { HeroStatic } from "@/components/home/HeroStatic";
import { ToolsGrid } from "@/components/home/ToolsGrid";
import { PricingSectionLazy } from "@/components/pricing/PricingSectionLazy";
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
      <HeroSection>
        <HeroStatic cursorDeeplink={cursorDeeplink} />
      </HeroSection>
      <ToolsGrid />
      <PricingSectionLazy />
    </>
  );
}
