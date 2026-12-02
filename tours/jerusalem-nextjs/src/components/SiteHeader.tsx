"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/content/site";
import { useLanguage } from "@/lib/i18n";
import { PersonIcon, WhatsAppIcon } from "@/components/icons";
import { MobileMenu } from "@/components/MobileMenu";

gsap.registerPlugin(ScrollTrigger);

const whatsappHref = `https://wa.me/${site.contact.whatsapp}`;

// Hero logo tilt, in degrees, and its depth layers (in px at full logo size).
const MAX_TILT_Y = 14;
const MAX_TILT_X = 9;
const DEPTH_LAYERS = 6;
const DEPTH_STEP = 2.6;

// Where the logo flies from the hero into the bar (desktop, motion allowed).
const FLY_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

// Browser support for a feature never changes while the page is open.
const noSubscribe = () => () => {};

// Fixed header. At the top of the page it is bare; once the page scrolls, a
// floating dark bar with rounded corners forms behind it (dark because the
// logo's tagline is white).
//
// On a page with a [data-logo-dock] element (the home hero), the logo starts
// out large over that element and rises into its place in the bar as the
// visitor scrolls.
export function SiteHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const slotRef = useRef<HTMLSpanElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const tiltRef = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // Only the home page has a hero for the logo to start from.
  const hasDock = pathname === "/";

  const navLinks = [
    { href: "/#itinerary", label: t.nav.itinerary },
    { href: "/#lead", label: t.nav.lead },
    { href: "/#register", label: t.nav.register },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    // Only on the home page itself: after navigating away, Next.js keeps the
    // previous page mounted but hidden, and measuring its (zero-size) dock
    // would shrink the logo away.
    const dock = hasDock ? document.querySelector<HTMLElement>("[data-logo-dock]") : null;
    const slot = slotRef.current;
    const logo = logoRef.current;

    // On the home page the logo is first rendered hidden (data-dock-pending),
    // so it doesn't flash in the bar before GSAP moves it out to the hero.
    const reveal = () => {
      if (!logo?.hasAttribute("data-dock-pending")) return;
      gsap.set(logo, { opacity: 0 });
      logo.removeAttribute("data-dock-pending");
      gsap.to(logo, { opacity: 1, duration: 0.6, ease: "power2.out" });
    };

    if (!dock || !slot || !logo) {
      reveal();
      return;
    }

    // The logo flies from the hero into the bar only on desktop. On phones the
    // browser scrolls natively, ahead of JavaScript, so a JS-driven flight
    // trails the page and feels stuck; there the hero shows its own logo that
    // scrolls with the page, and the bar's logo fades in once it has gone
    // (see heroLogoInView below).
    if (!window.matchMedia(FLY_QUERY).matches) logo.removeAttribute("data-dock-pending");
    const mm = gsap.matchMedia();
    mm.add(FLY_QUERY, () => {
      // Measured with the page at scroll 0: where the dock target sits
      // relative to the logo's resting place in the bar. Scales are relative
      // to the logo's full laid-out width (see .logo-mark).
      const measure = () => {
        const s = slot.getBoundingClientRect();
        const t = dock.getBoundingClientRect();
        return {
          x: t.left + t.width / 2 - (s.left + s.width / 2),
          y: t.top + window.scrollY + t.height / 2 - (s.top + s.height / 2),
          heroScale: t.width / site.logo.width,
          restScale: s.width / site.logo.width,
        };
      };

      // While the logo is out in the hero it tilts gently toward the mouse,
      // showing the depth layers behind it. Both fade out as it docks.
      const tilt = tiltRef.current;
      const depth = tilt ? tilt.querySelectorAll("[data-logo-depth]") : [];
      const rotX = tilt && gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3" });
      const rotY = tilt && gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3" });
      const pointer = { x: 0, y: 0 };
      let away = 1; // 1 = out in the hero, 0 = docked in the bar
      const applyTilt = () => {
        rotY?.(pointer.x * MAX_TILT_Y * away);
        rotX?.(-pointer.y * MAX_TILT_X * away);
      };
      const onPointer = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
        applyTilt();
      };
      gsap.set(depth, { opacity: window.scrollY > 0 ? 0 : 1 });
      const finePointer = window.matchMedia("(pointer: fine)").matches;
      if (finePointer) window.addEventListener("pointermove", onPointer);

      gsap.fromTo(
        logo,
        {
          xPercent: -50,
          yPercent: -50,
          x: () => measure().x,
          y: () => measure().y,
          scale: () => measure().heroScale,
        },
        {
          xPercent: -50,
          yPercent: -50,
          x: 0,
          y: 0,
          scale: () => measure().restScale,
          ease: "none",
          scrollTrigger: {
            start: 0,
            end: () => Math.max(240, measure().y),
            // Straight to the scroll position: Lenis already smooths it, and
            // a second smoothing here makes the logo lag behind the page.
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              away = 1 - self.progress;
              gsap.set(depth, { opacity: away });
              applyTilt();
            },
          },
        },
      );

      reveal();
      return () => window.removeEventListener("pointermove", onPointer);
    });

    return () => mm.revert();
  }, [hasDock, locale]);

  // Phones: browsers with scroll timelines hand the hero's logo over to the
  // bar with the carpet roll in globals.css. Others fall back to hiding the
  // bar's logo while the hero's own logo is on screen (the top 5rem counts as
  // off screen, since the bar covers it), so it fades in once that has gone.
  const [heroLogoInView, setHeroLogoInView] = useState(true);
  const rollsOnScroll = useSyncExternalStore(
    noSubscribe,
    () => CSS.supports("animation-timeline: view()"),
    () => false,
  );
  useEffect(() => {
    const dock = hasDock ? document.querySelector("[data-logo-dock]") : null;
    if (!dock) return;
    const observer = new IntersectionObserver(([entry]) => setHeroLogoInView(entry.isIntersecting), {
      rootMargin: "-80px 0px 0px 0px",
    });
    observer.observe(dock);
    return () => observer.disconnect();
  }, [hasDock]);
  const hideBarLogo = hasDock && heroLogoInView && !rollsOnScroll;

  const showBar = scrolled || !hasDock;

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-20 text-white">
      <div className="relative isolate mx-auto flex h-full max-w-7xl items-center gap-6 px-5 md:px-8">
        <span
          aria-hidden="true"
          className={`absolute inset-x-1.5 inset-y-2 -z-10 rounded-2xl bg-ink/95 shadow-[0_20px_44px_-26px_rgba(0,0,0,.7)] ring-1 ring-white/10 backdrop-blur-lg transition-all duration-500 ease-out md:inset-x-3 ${
            showBar ? "translate-y-0 scale-100 opacity-100" : "-translate-y-2 scale-[.98] opacity-0"
          }`}
        />

        {/* The slot holds the logo's small size in the bar. The logo itself is
            laid out at its full image size and scaled down into the slot, so
            it stays sharp when it is large in the hero. */}
        <span ref={slotRef} className="relative block aspect-[500/142] h-9 shrink-0 md:h-11">
          <Link
            ref={logoRef}
            href="/"
            aria-label={`${site.businessName} - ${t.nav.homeAria}`}
            data-dock-pending={hasDock || undefined}
            data-rolls={hasDock || undefined}
            className={`logo-mark absolute top-1/2 left-1/2 block [perspective:2000px] max-md:transition-opacity max-md:duration-500 max-md:motion-reduce:transition-none ${
              hideBarLogo ? "max-md:pointer-events-none max-md:opacity-0" : ""
            }`}
            style={{ width: site.logo.width }}
          >
            <span ref={tiltRef} className="relative block [transform-style:preserve-3d]">
              {/* Darkened copies stacked behind the logo give the letters depth when it tilts. */}
              {Array.from({ length: DEPTH_LAYERS }, (_, i) => (
                <Image
                  key={i}
                  data-logo-depth
                  src={site.logo.src}
                  alt=""
                  aria-hidden="true"
                  width={site.logo.width}
                  height={site.logo.height}
                  unoptimized
                  className="absolute inset-0 h-full w-full opacity-0"
                  style={{
                    transform: `translateZ(${-(i + 1) * DEPTH_STEP}px)`,
                    filter: `brightness(${0.55 - i * 0.05})`,
                  }}
                />
              ))}
              <Image
                src={site.logo.src}
                alt={site.businessName}
                width={site.logo.width}
                height={site.logo.height}
                unoptimized
                className="relative block h-auto w-full"
                preload
              />
            </span>
          </Link>
        </span>

        <nav aria-label={t.nav.mainLabel} className="hidden gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-[15px] opacity-80 transition-opacity hover:opacity-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-full bg-white/10 p-0.5 text-xs font-bold ring-1 ring-white/20"
          >
            <button
              type="button"
              onClick={() => setLocale("he")}
              aria-pressed={locale === "he"}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                locale === "he" ? "bg-brand-cyan text-ink" : "text-white/75 hover:text-white"
              }`}
            >
              עב
            </button>
            <button
              type="button"
              onClick={() => setLocale("ru")}
              aria-pressed={locale === "ru"}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                locale === "ru" ? "bg-brand-cyan text-ink" : "text-white/75 hover:text-white"
              }`}
            >
              РУ
            </button>
          </div>
          <a
            href={`tel:${site.contact.phone}`}
            dir="ltr"
            className="hidden text-[15px] font-bold opacity-90 hover:opacity-100 sm:block"
          >
            {site.contact.phone}
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener"
            aria-label={t.nav.whatsappAria}
            className="grid size-10 place-items-center rounded-full bg-[#25d366] text-white transition-transform hover:scale-105"
          >
            <WhatsAppIcon className="size-6" />
          </a>
          <Link
            href="/admin"
            aria-label={t.nav.account}
            title={t.nav.account}
            className="grid size-10 place-items-center rounded-full ring-1 ring-white/30 transition-colors hover:bg-white/10"
          >
            <PersonIcon className="size-5" />
          </Link>
          <MobileMenu links={navLinks} whatsappHref={whatsappHref} />
        </div>
      </div>
    </header>
  );
}
