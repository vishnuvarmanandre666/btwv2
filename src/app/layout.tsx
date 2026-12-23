import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Inter } from "next/font/google";
import { homeTitle, ogImage } from "@/lib/seo";
import { site } from "@/lib/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Chakra_Petch({ subsets: ["latin"], variable: "--font-chakra", weight: ["500", "600", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: homeTitle, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", url: "/", siteName: site.name, title: homeTitle, description: site.description, locale: "en_IN", images: [ogImage] },
  twitter: { card: "summary_large_image", title: homeTitle, description: site.description, images: [ogImage.url] },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
