"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { site } from "@/content/site";
import { WhatsAppIcon } from "@/components/icons";

type NavLink = { href: string; label: string };

// Phone-only menu: a ☰ button that opens a full-screen panel with the site
// links and contact options. Closes on ✕, on Escape, or when a link is used.
export function MobileMenu({ links, whatsappHref }: { links: NavLink[]; whatsappHref: string }) {
  const [open, setOpen] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // Keep the page behind the menu from scrolling while it is open.
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const opener = openRef.current;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      // Give focus back to the ☰ button the menu was opened from.
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={openRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label="פתיחת התפריט"
        className="grid size-10 place-items-center rounded-full ring-1 ring-white/30 transition-colors hover:bg-white/10 md:hidden"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current" strokeWidth={2} strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="תפריט"
        inert={!open}
        className={`fixed inset-0 z-[60] flex flex-col bg-ink text-white transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between px-5">
          <Image
            src={site.logo.src}
            alt={site.businessName}
            width={site.logo.width}
            height={site.logo.height}
            unoptimized
            className="h-9 w-auto"
          />
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="סגירת התפריט"
            className="grid size-10 place-items-center rounded-full ring-1 ring-white/30 transition-colors hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current" strokeWidth={2} strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label="ניווט ראשי" className="flex flex-col px-5 pt-6">
          {[...links, { href: "/account", label: "האזור האישי" }].map((link, i) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`border-b border-white/10 py-5 font-serif text-3xl font-bold transition-all duration-500 ease-out motion-reduce:transition-none ${
                open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms" }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto grid gap-3 px-5 pb-10">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener"
            className="flex items-center justify-center gap-2 rounded-full bg-[#25d366] py-3.5 font-bold text-white"
          >
            <WhatsAppIcon className="size-5" />
            שליחת הודעה ב-WhatsApp
          </a>
          <a
            href={`tel:${site.contact.phone}`}
            className="rounded-full py-3.5 text-center font-bold ring-1 ring-white/30"
          >
            התקשרו: <span dir="ltr">{site.contact.phone}</span>
          </a>
        </div>
      </div>
    </>
  );
}
