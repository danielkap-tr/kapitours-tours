import type { Metadata } from "next";
import { Heebo, Frank_Ruhl_Libre } from "next/font/google";
import { site } from "@/content/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollReset } from "@/components/ScrollReset";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
});

const frankRuhl = Frank_Ruhl_Libre({
  variable: "--font-frank-ruhl",
  subsets: ["hebrew", "latin"],
});

export const metadata: Metadata = {
  // Shared links (WhatsApp, Facebook) need absolute image URLs.
  metadataBase: new URL(site.url),
  title: {
    default: `${site.tripName} | ${site.businessName}`,
    template: `%s | ${site.businessName}`,
  },
  description: site.description,
  // The preview shown when the link is shared. Its image is
  // app/opengraph-image.jpg (and twitter-image.jpg).
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: site.businessName,
    title: `${site.tripName} | ${site.businessName}`,
    description: site.shareDescription,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${heebo.variable} ${frankRuhl.variable} h-full antialiased`}
    >
      <head />
      <body className="min-h-full flex flex-col">
        <ScrollReset />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
