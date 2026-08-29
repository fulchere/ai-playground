import { preload } from "react-dom";
import { TOOL_HERO_ASSETS, type ToolSlug } from "@/lib/tools/hero-assets";

type ToolHeroImageProps = {
  slug: ToolSlug;
};

/**
 * Above-fold LCP image for /tools/* pages (RSC).
 * Static public asset with fetchpriority=high - no next/image optimizer hop.
 */
export function ToolHeroImage({ slug }: ToolHeroImageProps) {
  const { src, width, height, alt } = TOOL_HERO_ASSETS[slug];
  preload(src, { as: "image", fetchPriority: "high" });

  return (
    <div className="overflow-hidden border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        fetchPriority="high"
        decoding="async"
        className="aspect-video h-auto w-full object-cover object-top"
      />
    </div>
  );
}
