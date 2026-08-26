import { HeroSection } from "@/components/home/HeroSection";
import { ToolsGrid } from "@/components/home/ToolsGrid";
import { PricingSection } from "@/components/pricing/PricingSection";
import { TestimonialsStrip } from "@/components/testimonials/TestimonialsStrip";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TestimonialsStrip />
      <ToolsGrid />
      <PricingSection />
    </>
  );
}
