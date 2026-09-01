import Image from "next/image";
import placeholder from "../../../public/marketing/screenshots/placeholder.webp";
import { getPseoShotAsset } from "@/lib/pseo/shot-assets";

const FALLBACK_BLUR =
  "data:image/webp;base64,UklGRjIAAABXRUJQVlA4ICYAAAAwAQCdASoMAAcAA4BaJaQAA3AA/vPya5wxE2H+ol76Btrb+FAAAA==";

type ScreenshotLcpImageProps = {
  domain: string;
  slug: string;
  alt: string;
};

/**
 * Above-fold LCP image for pSEO screenshot pages (RSC).
 * Uses CDN display.webp + LQIP when a seeded shot exists; otherwise marketing poster.
 * CDN heroes bypass Vercel Image Optimization (pre-baked WebP).
 */
export function ScreenshotLcpImage({
  domain,
  slug,
  alt,
}: ScreenshotLcpImageProps) {
  const asset = getPseoShotAsset(slug);
  const src = asset?.displayUrl ?? placeholder;
  const blur = asset?.lqip ?? FALLBACK_BLUR;
  const isCdnHero = asset != null;

  return (
    <div className="mt-6 overflow-hidden border border-border bg-card">
      <Image
        src={src}
        alt={alt}
        width={1280}
        height={720}
        sizes="(max-width: 896px) 100vw, 896px"
        preload
        quality={75}
        unoptimized={isCdnHero}
        placeholder="blur"
        blurDataURL={blur}
        className="aspect-video h-auto w-full object-cover object-top"
      />
      <p className="sr-only">Static preview of {domain}</p>
    </div>
  );
}
