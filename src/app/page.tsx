import { HeroSection } from "@/components/home/HeroSection";
import { ToolsGrid } from "@/components/home/ToolsGrid";
import { PricingSection } from "@/components/pricing/PricingSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ToolsGrid />
      <PricingSection />
    </>
  );
}
