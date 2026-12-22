import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import { site } from "@/lib/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
const body = Inter({ subsets: ["latin"], variable: "--font-inter" });

const title = "BeyondTheWeb (BTW) | Digital Innovation & Technology Agency";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  openGraph: { type: "website", url: "/", siteName: site.name, title, description: site.description, locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
