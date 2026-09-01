import { SIGNUP_CREDITS, PAID_PLAN_STARTING_PRICE } from "@/lib/pricing";
import { getCursorDeeplink } from "@/lib/discovery/mcp-install.server";
import { HeroSection } from "@/components/home/HeroSection";
import { HeroStatic } from "@/components/home/HeroStatic";
import { ToolsGrid } from "@/components/home/ToolsGrid";
import { PricingSectionLazy } from "@/components/pricing/PricingSectionLazy";
import { CommercialDiscoveryLinks } from "@/components/seo/CommercialDiscoveryLinks";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "ForgeKit - Screenshot and PDF API without Puppeteer",
  description:
    `Managed screenshots, PDFs, OG images, and link previews. REST API with ${SIGNUP_CREDITS.toLocaleString()} free credits to start, or MCP for Cursor and Claude Code.`,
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
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CommercialDiscoveryLinks className="mt-16 border-t border-border pt-12" />
      </div>
      <PricingSectionLazy />
    </>
  );
}
