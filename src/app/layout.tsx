import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SiteMotionChrome } from "@/components/layout/SiteMotionChrome";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { DeferredClientShell } from "@/components/analytics/DeferredClientShell";
import { WebVitalsReporter } from "@/components/analytics/WebVitalsReporter";
import { ToolsAwareVisitTracker } from "@/components/analytics/ToolsAwareVisitTracker";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-plex-sans",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <SiteMotionChrome>
            <JsonLd />
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
          </SiteMotionChrome>
        </ThemeProvider>
        <DeferredClientShell />
        <WebVitalsReporter />
        <ToolsAwareVisitTracker />
        <Analytics />
      </body>
    </html>
  );
}
