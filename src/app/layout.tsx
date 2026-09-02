import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Source_Code_Pro, Source_Sans_3 } from "next/font/google";
import { SiteMotionChrome } from "@/components/layout/SiteMotionChrome";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { DeferredClientShell } from "@/components/analytics/DeferredClientShell";
import { WebVitalsReporter } from "@/components/analytics/WebVitalsReporter";
import { ToolsAwareVisitTracker } from "@/components/analytics/ToolsAwareVisitTracker";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-source-sans",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const sourceMono = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-source-mono",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "ForgeKit: Developer Utility APIs",
    template: "%s | ForgeKit",
  },
  description:
    "One API for screenshots, PDFs, OG images, and QR codes. Agent-native with MCP support.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev",
  ),
  icons: {
    icon: [
      { url: "/icon.png", sizes: "96x96", type: "image/png" },
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ff4801",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sourceSans.variable} ${sourceMono.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent"
        >
          Skip to main content
        </a>
        <SiteMotionChrome>
          <JsonLd />
          <SiteHeader />
          <main id="main-content">{children}</main>
          <SiteFooter />
        </SiteMotionChrome>
        <DeferredClientShell />
        <WebVitalsReporter />
        <ToolsAwareVisitTracker />
        <Analytics />
      </body>
    </html>
  );
}
