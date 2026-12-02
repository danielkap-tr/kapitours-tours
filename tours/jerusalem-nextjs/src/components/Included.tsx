"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { included, pricing, type IncludedIcon } from "@/content/trip";
import { useLanguage } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

// Simple line icons for the "included" cards, drawn on a 24×24 grid.
const ICONS: Record<IncludedIcon, ReactNode> = {
  plane: (
    <path d="M2.5 13.5 21 6.5c.8-.3 1.3.7.6 1.2L9 16l-1.5 4.5-1.8-.6.6-4.4-4-1.3ZM9 16l-3-1" />
  ),
  bed: (
    <>
      <path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" />
      <circle cx="7" cy="11" r="1.8" />
    </>
  ),
  bus: (
    <>
      <rect x="4" y="3.5" width="16" height="14" rx="2.5" />
      <path d="M4 11h16M8 21v-3.5M16 21v-3.5" />
      <circle cx="8" cy="14.5" r=".6" />
      <circle cx="16" cy="14.5" r=".6" />
    </>
  ),
  guide: (
    <>
      <circle cx="12" cy="7" r="3.5" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </>
  ),
  food: (
    <path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2 1-3.5 3.5-3.5 7 0 2 1 3 3.5 3" />
  ),
  ticket: (
    <path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3ZM14 6v12" />
  ),
  museum: (
    <>
      <path d="M3 9 12 4l9 5H3Z" />
      <path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9" />
      <path d="M3 18h18M2 21h20" />
    </>
  ),
};

function Icon({ name, className }: { name: IncludedIcon; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`fill-none stroke-brand-cyan ${className}`}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

// `wide` puts the price beside the details (on md and up), so the card stays
// low enough to fit under the heading of the pinned section.
function PriceCard({ wide = false, className = "" }: { wide?: boolean; className?: string }) {
  const { t } = useLanguage();
  return (
    <div
      className={`grid gap-5 rounded-3xl bg-ink/95 p-6 ring-1 ring-brand-cyan/50 md:p-8 ${
        wide ? "md:grid-cols-2 md:items-center md:gap-8" : ""
      } ${className}`}
    >
      <div>
        <p className="text-sm text-white/60">{t.included.priceLabel}</p>
        <p className="mt-1 text-5xl font-bold md:text-6xl">
          <bdi dir="ltr">{pricing.price}</bdi>
        </p>
        <p className="mt-1 text-white/70">{t.included.per}</p>
      </div>
      <div>
        <p className="rounded-xl bg-white/5 px-4 py-3 text-sm text-white/80">{t.included.payments}</p>
        <p className="mt-4 text-sm font-bold">{t.included.notIncludedLabel}</p>
        <ul className="mt-1.5 grid gap-1 text-sm text-white/60">
          {t.included.notIncluded.map((item: string) => (
            <li key={item} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-px w-3 bg-white/40" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const SPARKS = 28;
// On short screens (laptops with the browser's bars and the taskbar) the ring
// uses smaller cards and drops the subtitle, so it fits under the heading.
// Keep in sync with the [@media(max-height:760px)] classes below.
const SHORT_SCREEN = "(max-height: 760px)";
// One full turn of the ring, ending with the last card facing front.
const STEP = 360 / included.length;

export function Included() {
  const { t } = useLanguage();
  const pinRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pin = pinRef.current;
    const ring = ringRef.current;
    const flash = flashRef.current;
    const wave = waveRef.current;
    const price = priceRef.current;
    if (!pin || !ring || !flash || !wave || !price) return;

    const mm = gsap.matchMedia();
    // Re-run whenever the card size changes (see SHORT_SCREEN and md: below).
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        wide: "(min-width: 768px)",
        short: SHORT_SCREEN,
      },
      (context) => {
        if (!context.conditions?.motion) return;
        const cards = gsap.utils.toArray<HTMLElement>("[data-ring-card]", ring);
        if (cards.length === 0) return;
        const faces = cards.map((card) => card.firstElementChild as HTMLElement);
        const sparks = gsap.utils.toArray<HTMLElement>("[data-spark]", pin);

        // Cards stand around a circle just wide enough for them not to touch.
        const radius = (cards[0].offsetWidth / (2 * Math.tan(Math.PI / cards.length))) * 1.12;
        const place = (i: number, r: number) => {
          const a = (i * STEP * Math.PI) / 180;
          return { x: r * Math.sin(a), z: r * Math.cos(a), rotationY: i * STEP };
        };
        cards.forEach((card, i) => gsap.set(card, place(i, radius)));

        // The card facing front is lit; the ones turning away fade back.
        const light = () => {
          const turn = Number(gsap.getProperty(ring, "rotationY"));
          faces.forEach((face, i) => {
            const facing = Math.cos(((i * STEP + turn) * Math.PI) / 180);
            face.style.opacity = String(0.25 + 0.75 * Math.max(0, facing) ** 2);
          });
        };
        light();

        // The stage is held in place by CSS sticky inside a tall track (see
        // below), not by ScrollTrigger's pin. On phones the browser scrolls
        // natively, ahead of JavaScript, and a JS pin lags a frame behind and
        // visibly jumps; sticky is handled by the browser itself.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // 1. The ring turns once with the scroll, showing each card in turn.
        tl.to(ring, {
          rotationY: -STEP * (cards.length - 1),
          ease: "none",
          duration: cards.length - 1,
          onUpdate: light,
        })
          .to({}, { duration: 0.4 })
          // 2. The cards burst outward, tumbling as they fly, with a flash of
          //    light, a shock wave and sparks...
          .to(
            cards,
            {
              x: (i) => place(i, radius * 4).x,
              z: (i) => place(i, radius * 4).z,
              y: (i) => (i % 2 ? -1 : 1) * (60 + i * 25),
              rotationX: (i) => (i % 2 ? 1 : -1) * 70,
              rotationZ: (i) => (i % 3 - 1) * 40,
              duration: 0.9,
              ease: "power3.out",
            },
            "burst",
          )
          .to(cards, { opacity: 0, duration: 0.6, ease: "power1.in" }, "burst")
          .fromTo(flash, { scale: 0.2, opacity: 0 }, { scale: 1.1, opacity: 1, duration: 0.15, ease: "power2.out" }, "burst")
          .to(flash, { scale: 3, opacity: 0, duration: 0.9, ease: "power2.out" }, ">")
          // immediateRender: false keeps the wave and sparks hidden until the
          // burst; otherwise their visible "from" state shows from the start.
          .fromTo(
            wave,
            { scale: 0, opacity: 1 },
            { scale: 4, opacity: 0, duration: 0.9, ease: "power2.out", immediateRender: false },
            "burst",
          )
          .fromTo(
            sparks,
            { x: 0, y: 0, scale: 1.4, opacity: 1 },
            {
              immediateRender: false,
              x: (i) => Math.cos((i / SPARKS) * Math.PI * 2 + i) * (240 + (i % 4) * 90),
              y: (i) => Math.sin((i / SPARKS) * Math.PI * 2 + i) * (240 + (i % 4) * 90),
              scale: 0.2,
              opacity: 0,
              duration: 1,
              ease: "power3.out",
            },
            "burst",
          )
          // 3. ...and the price pops in where they were.
          .fromTo(
            price,
            { scale: 0.3, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(2)" },
            "burst+=0.25",
          )
          .to({}, { duration: 1 });
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section id="included" className="scroll-mt-20 bg-ink text-white">
      {/* Animated version: pinned while the ring turns, bursts and reveals the price. */}
      {/* A tall track (one screen to look at plus 3.5 screens of scrolling)
          with the stage stuck to the top of the screen while it passes. */}
      <div ref={pinRef} className="relative h-[450svh] motion-reduce:hidden">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div className="mx-auto flex h-full max-w-7xl flex-col px-5 pt-24 pb-6 md:px-8 md:pt-28">
            <h2 className="text-4xl font-bold md:text-6xl">{t.included.heading}</h2>
            <p className="mt-3 max-w-xl text-white/70 md:text-lg [@media(max-height:760px)]:hidden">
              {t.included.subtitle}
            </p>

            <div className="relative flex flex-1 items-center justify-center [perspective:1800px]">
              {/* A slight downward tilt shows the ring as a ring, not a row. */}
              <div className="[transform-style:preserve-3d] [transform:rotateX(-8deg)]">
                <div
                  ref={ringRef}
                  className="relative aspect-[3/4] w-52 [transform-style:preserve-3d] md:w-64 [@media(max-height:760px)]:w-44"
                >
                  {t.included.items.map((item: any) => (
                    <div
                      key={item.icon}
                      data-ring-card
                      className="absolute inset-0 [backface-visibility:hidden]"
                    >
                      <div className="flex size-full flex-col overflow-hidden rounded-2xl bg-[#1b2635] ring-1 ring-white/15">
                        {/* The picture takes whatever height the text leaves,
                            so the text is never cut off on small cards. */}
                        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-gradient-to-br from-accent/40 to-brand-cyan/10">
                          {item.image ? (
                            <Image src={item.image} alt="" fill sizes="16rem" className="object-cover" />
                          ) : (
                            <Icon name={item.icon} className="size-16 md:size-20" />
                          )}
                        </div>
                        {/* Every card gets the same text block, a one-line title
                            and exactly two lines of text, so all cards match. */}
                        <div className="flex flex-col p-4">
                          <h3 className="flex items-center gap-2 font-sans text-base font-bold whitespace-nowrap md:text-lg">
                            <Icon name={item.icon} className="size-5 shrink-0" />
                            <span className="truncate">{item.title}</span>
                          </h3>
                          <p className="mt-1.5 line-clamp-2 min-h-[2lh] text-xs leading-relaxed text-white/65 md:text-sm">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* The burst: a flash of light, a shock wave ring and sparks
                  flying out from the centre. */}
              <div
                ref={flashRef}
                aria-hidden="true"
                className="pointer-events-none absolute size-96 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.95),rgba(61,204,247,.7)_18%,rgba(61,204,247,.2)_45%,transparent_70%)] opacity-0"
              />
              <div
                ref={waveRef}
                aria-hidden="true"
                className="pointer-events-none absolute size-48 rounded-full border-2 border-brand-cyan opacity-0 shadow-[0_0_30px_rgba(61,204,247,.6)]"
              />
              {Array.from({ length: SPARKS }, (_, i) => (
                <span
                  key={i}
                  data-spark
                  aria-hidden="true"
                  className={`pointer-events-none absolute rounded-full opacity-0 ${
                    i % 2 ? "size-2 bg-brand-cyan" : "size-1.5 bg-white"
                  }`}
                />
              ))}

              <div ref={priceRef} className="absolute w-[min(90vw,24rem)] opacity-0 md:w-[40rem]">
                <PriceCard wide className="shadow-[0_0_80px_-10px_rgba(61,204,247,.45)]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static version for visitors who ask for reduced motion. */}
      <div className="mx-auto hidden max-w-7xl px-5 py-24 motion-reduce:block md:px-8 md:py-32">
        <h2 className="text-4xl font-bold md:text-6xl">{t.included.heading}</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-10">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.included.items.map((item: any) => (
              <li key={item.icon} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <Icon name={item.icon} className="size-9 rounded-xl bg-brand-cyan/15 p-1.5" />
                <h3 className="mt-4 font-sans text-lg font-bold">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/65">{item.text}</p>
              </li>
            ))}
          </ul>
          <PriceCard />
        </div>
      </div>
    </section>
  );
}
