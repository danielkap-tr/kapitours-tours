"use client";

import { useEffect, useRef, type CSSProperties, type ComponentType } from "react";
import { site } from "@/content/site";
import { useLanguage } from "@/lib/i18n";
import { FacebookIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "./icons";

type SocialLinkItem = {
  id: "whatsapp" | "phone" | "email" | "facebook";
  href: string;
  Icon: ComponentType<{ className?: string }>;
  brand: string;
  on: string;
  wiggle: string;
  external?: boolean;
  ping?: boolean;
};

const LINKS: SocialLinkItem[] = [
  {
    id: "whatsapp",
    href: `https://wa.me/${site.contact.whatsapp}`,
    Icon: WhatsAppIcon,
    brand: "#25d366",
    on: "#111a26",
    wiggle: "social-pop",
    external: true,
    ping: true,
  },
  {
    id: "phone",
    href: `tel:${site.contact.phone}`,
    Icon: PhoneIcon,
    brand: "#3dccf7",
    on: "#111a26",
    wiggle: "social-ring",
  },
  {
    id: "email",
    href: `mailto:${site.contact.email}`,
    Icon: MailIcon,
    brand: "#9aa8ff",
    on: "#111a26",
    wiggle: "social-bounce",
  },
  {
    id: "facebook",
    href: site.contact.facebook,
    Icon: FacebookIcon,
    brand: "#1877f2",
    on: "#ffffff",
    wiggle: "social-flip",
    external: true,
  },
];

// Round contact buttons that pop in one after another when they scroll into
// view, fill with the platform's colour on hover and play a small animation.
export function SocialLinks() {
  const { t } = useLanguage();
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.shown = "";
        io.disconnect();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ul ref={list} className="flex flex-wrap gap-4 md:gap-5">
      {LINKS.map(({ id, href, Icon, brand, on, wiggle, external, ping }, i) => {
        const label = t.footer.social[id];
        return (
          <li key={id} className="social-item" style={{ "--i": i } as CSSProperties}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener" } : {})}
              className="social-link flex flex-col items-center gap-2 outline-none"
              style={{ "--brand": brand, "--on": on, "--wiggle": wiggle } as CSSProperties}
            >
              <span className="relative">
                {ping && <span aria-hidden="true" className="social-ping absolute inset-0 rounded-full" />}
                <span className="social-circle relative grid size-14 place-items-center overflow-hidden rounded-full bg-white/[.06] ring-1 ring-white/15">
                  <span aria-hidden="true" className="social-fill absolute inset-0 rounded-full" />
                  <Icon className="social-icon relative size-6" />
                </span>
              </span>
              <span className="text-xs text-white/60 transition-colors">{label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
