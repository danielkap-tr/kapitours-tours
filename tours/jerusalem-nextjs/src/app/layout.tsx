import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Heebo, Frank_Ruhl_Libre, Rubik } from "next/font/google";
import { site } from "@/content/site";
import { LanguageProvider } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollReset } from "@/components/ScrollReset";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["cyrillic", "latin"],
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

async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${heebo.variable} ${rubik.variable} ${frankRuhl.variable} h-full antialiased`}
    >
      <head />
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <ScrollReset />
          <SiteHeader />
          {children}
          <SiteFooter yearNode={<Year />} />
        </LanguageProvider>
      </body>
    </html>
  );
}
