import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppToaster } from "@/components/ui/sonner";
import { VisitTracker } from "@/components/analytics/VisitTracker";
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
          <MotionProvider>
            <JsonLd />
            <ScrollProgress />
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
          </MotionProvider>
        </ThemeProvider>
        <AppToaster />
        <VisitTracker />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
