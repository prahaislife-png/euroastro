import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Sky } from "@/components/Sky";
import { getMessages, isLocale, locales } from "@/i18n";
import { env } from "@/lib/env";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const m = getMessages(isLocale(lang) ? lang : "en");
  return {
    metadataBase: new URL(env.appUrl),
    title: { default: `${m.brand}: ${m.tagline}`, template: `%s | ${m.brand}` },
    description: m.metaDescription,
    openGraph: { siteName: m.brand, type: "website" },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#070617" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang}>
      <head>
        <link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <Sky />
        <SiteHeader locale={lang} />
        <main>{children}</main>
        <SiteFooter locale={lang} />
        {/* Cookie-free, privacy-friendly page analytics. */}
        <Analytics />
      </body>
    </html>
  );
}
