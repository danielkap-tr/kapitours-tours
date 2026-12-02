"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { itinerary } from "@/content/trip";
import { useLanguage } from "@/lib/i18n";
import { SocialLinks } from "./SocialLinks";

const LICENSES: Record<string, string> = {
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0 PL": "https://creativecommons.org/licenses/by-sa/3.0/pl/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

// Every photo under a Creative Commons license, with its author and license
// (credit is "Author, License").
const credits = itinerary.flatMap(({ day, image }) => {
  if (!image?.credit) return [];
  const at = image.credit.lastIndexOf(", ");
  const license = image.credit.slice(at + 2);
  return [{ day, alt: image.alt, author: image.credit.slice(0, at), license, source: image.source }];
});

const heading = "mb-4 font-sans text-sm font-bold tracking-wide text-white";
const link = "text-white/65 transition-colors hover:text-brand-cyan";

export function SiteFooter({ yearNode }: { yearNode: ReactNode }) {
  const { t } = useLanguage();
  const { legal } = site;
  const legalLine = [
    legal.name,
    legal.number && `${t.footer.businessNumber} ${legal.number}`,
    legal.city,
  ]
    .filter(Boolean)
    .join(" · ");

  const navItems = [
    { href: "/#itinerary", label: t.nav.itinerary },
    { href: "/#lead", label: t.nav.lead },
    { href: "/#register", label: t.nav.register },
    { href: "/admin", label: t.nav.account },
  ];

  const infoItems = [
    { href: "/terms", label: t.footer.terms },
    { href: "/privacy", label: t.footer.privacy },
    { href: "/accessibility", label: t.footer.accessibility },
  ];

  return (
    <footer className="relative bg-ink text-white">
      {/* A thin brand-coloured line that fades out at the edges. */}
      <div aria-hidden="true" className="h-px bg-gradient-to-l from-transparent via-brand-cyan/50 to-transparent" />

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 px-5 py-14 md:grid-cols-12 md:gap-8 md:px-8 md:py-16">
        <div className="col-span-2 flex flex-col gap-6 md:col-span-6">
          <Link href="/" aria-label={`${site.businessName}, ${t.nav.homeAria}`} className="w-48">
            <Image src={site.logo.src} alt="" width={site.logo.width} height={site.logo.height} unoptimized className="h-auto w-full" />
          </Link>
          <p className="max-w-sm leading-relaxed text-white/70">{t.tagline}</p>
          <SocialLinks />
        </div>

        <nav aria-label={t.nav.footerNavLabel} className="md:col-span-3">
          <p className={heading}>{t.footer.navigation}</p>
          <ul className="grid gap-3">
            {navItems.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t.nav.footerInfoLabel} className="md:col-span-3">
          <p className={heading}>{t.footer.info}</p>
          <ul className="grid gap-3">
            {infoItems.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-sm text-white/50 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p>
              © {yearNode} {site.businessName}. {t.footer.rights}
              {legalLine && <span> {legalLine}</span>}
            </p>
            <p>
              <a href={`tel:${site.contact.phone}`} dir="ltr" className={link}>
                {site.contact.phone}
              </a>
              <span aria-hidden="true"> · </span>
              <a href={`mailto:${site.contact.email}`} className={link}>
                {site.contact.email}
              </a>
            </p>
          </div>

          {credits.length > 0 && (
            <details className="group">
              <summary className="w-fit cursor-pointer list-none transition-colors hover:text-white/80 [&::-webkit-details-marker]:hidden">
                {t.footer.photoCredits}{" "}
                <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <ul className="mt-3 grid gap-1.5 text-xs leading-relaxed">
                {credits.map((c) => (
                  <li key={c.day}>
                    {t.footer.dayPrefix} {c.day}, {c.alt}:{" "}
                    <bdi dir="ltr">
                      {c.source ? (
                        <a href={c.source} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">
                          {c.author}
                        </a>
                      ) : (
                        c.author
                      )}
                      ,{" "}
                      {LICENSES[c.license] ? (
                        <a href={LICENSES[c.license]} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">
                          {c.license}
                        </a>
                      ) : (
                        c.license
                      )}
                    </bdi>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </footer>
  );
}
