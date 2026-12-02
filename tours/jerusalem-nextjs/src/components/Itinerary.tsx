"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { itinerary, stops, type StopId } from "@/content/trip";
import { JERUSALEM_MAP } from "@/content/jerusalem-map";
import { useLanguage } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

const project = (lat: number, lon: number) => ({
  x: (lon - JERUSALEM_MAP.minLon) * JERUSALEM_MAP.kx + JERUSALEM_MAP.pad,
  y: (JERUSALEM_MAP.maxLat - lat) * JERUSALEM_MAP.ky + JERUSALEM_MAP.pad,
});

// The route visits each day's stops in order (a stop repeated back to back is
// drawn once). dayEnd[i] is how far along the route the line has reached by
// the end of day i.
const route: { id: StopId; x: number; y: number }[] = [];
const dayEnd: number[] = [];
for (const day of itinerary) {
  for (const id of day.stops) {
    if (route.at(-1)?.id !== id) route.push({ id, ...project(stops[id].lat, stops[id].lon) });
  }
  dayEnd.push(route.length - 1);
}
const routeLength = route.map((_, i) =>
  route
    .slice(1, i + 1)
    .reduce((sum, p, j) => sum + Math.hypot(p.x - route[j].x, p.y - route[j].y), 0),
);
const routePath = "M" + route.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L");
const totalLength = routeLength.at(-1) ?? 0;

// The point `len` along the route, and whether the route is heading left there.
const pointAt = (len: number) => {
  let i = 0;
  while (i < route.length - 2 && len > routeLength[i + 1]) i++;
  const a = route[i];
  const b = route[Math.min(i + 1, route.length - 1)];
  const span = routeLength[i + 1] - routeLength[i] || 1;
  const t = Math.min(1, Math.max(0, (len - routeLength[i]) / span));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, heading: b.x - a.x };
};

// Each stop gets one dot, at the first point the route reaches it.
const mapStops = (Object.keys(stops) as StopId[])
  .map((id) => ({ id, firstVisit: route.findIndex((p) => p.id === id) }))
  .filter((s) => s.firstVisit >= 0)
  .map((s) => ({ ...s, ...route[s.firstVisit], name: stops[s.id].name }));

// Label positioning for Jerusalem stops
const LABEL_SIDE: Partial<Record<StopId, keyof typeof LABEL_POSITION>> = {
  wailing_wall: "right",
  dome: "above",
};
// Offsets leave room for the bus, which sits centred on the current stop.
const LABEL_POSITION = {
  left: "right-4 top-0 -translate-y-1/2 md:right-5",
  right: "left-4 top-0 -translate-y-1/2 md:left-5",
  below: "top-3 left-0 -translate-x-1/2",
  above: "bottom-3 left-0 -translate-x-1/2",
};

type State = "active" | "visited" | "upcoming";

const cardState = (card: number, active: number): State =>
  card === active ? "active" : card < active ? "visited" : "upcoming";

// `current` is the furthest route point reached so far. Stops up to it are
// lit, and only the one at it pulses, marking where the trip is now.
const stopState = (stop: (typeof mapStops)[number], current: number): State =>
  stop.firstVisit > current ? "upcoming" : route[current].id === stop.id ? "active" : "visited";

export function Itinerary() {
  const { t } = useLanguage();
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const busRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    const line = routeRef.current;
    const bus = busRef.current;
    if (!root || !list || !line || !bus) return;

    const cards = gsap.utils.toArray<HTMLElement>("[data-day-card]", root);
    const dots = gsap.utils.toArray<HTMLElement>("[data-stop]", root);
    const photos = gsap.utils.toArray<HTMLElement>("[data-day-photo]", root);

    // Highlighting is plain DOM attributes, so scrolling never re-renders React.
    let active = 0;
    // How much of the route the line has drawn; null when it isn't animating.
    let drawn: number | null = null;
    const update = () => {
      cards.forEach((card, i) => (card.dataset.state = cardState(i, active)));
      photos.forEach((photo) => (photo.dataset.state = cardState(Number(photo.dataset.dayPhoto), active)));
      // While the line animates, the trip is wherever the line has reached;
      // otherwise it is at the end of the active day.
      const progress = drawn;
      const current =
        progress === null
          ? dayEnd[active]
          : routeLength.findLastIndex((len) => len <= progress + 0.5);
      dots.forEach((dot, i) => (dot.dataset.state = stopState(mapStops[i], current)));

      // The bus rides at the tip of the line (or at the day's last stop when
      // the line isn't animating), facing the way the route is heading.
      const at = pointAt(progress ?? routeLength[current]);
      bus.style.left = `${(at.x / JERUSALEM_MAP.width) * 100}%`;
      bus.style.top = `${(at.y / JERUSALEM_MAP.height) * 100}%`;
      if (Math.abs(at.heading) > 20) bus.dataset.facing = at.heading < 0 ? "left" : "right";
    };

    const mm = gsap.matchMedia(root);
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)" },
      (context) => {
        // The "reading line" a card must reach to become the current day.
        const reading = "center";

        // The active day comes straight from how far the list has scrolled
        // (the cards are equal height), so a jump past several days, or a load
        // part-way down the page, still lands on the right one.
        const setFromProgress = (self: ScrollTrigger) => {
          const next = Math.min(itinerary.length - 1, Math.floor(self.progress * itinerary.length));
          if (next === active) return;
          active = next;
          update();
        };
        ScrollTrigger.create({
          trigger: list,
          start: `top ${reading}`,
          end: `bottom ${reading}`,
          onUpdate: setFromProgress,
          onRefresh: setFromProgress,
        });

        if (!context.conditions?.motion) return;

        // The cards are equal height, so the list's scroll range splits into
        // one unit per day, and card i sits on the reading line at i + 0.5.
        // The bus waits at day i's stop while its card is around the line
        // (i + 0.2 to i + 0.7), then drives on to the next day's stops,
        // arriving just before that card reaches the line.
        gsap.set(line, { strokeDasharray: totalLength, strokeDashoffset: totalLength });
        drawn = 0;
        const tl = gsap.timeline({
          // scrub: true ties the line straight to the scroll position; Lenis
          // already smooths the scroll, and a second smoothing here lags.
          scrollTrigger: { trigger: list, start: `top ${reading}`, end: `bottom ${reading}`, scrub: true },
          onUpdate: () => {
            drawn = totalLength - Number(gsap.getProperty(line, "strokeDashoffset"));
            update();
          },
        });
        itinerary.forEach((_, i) => {
          if (i === 0) return;
          tl.to(
            line,
            { strokeDashoffset: totalLength - routeLength[dayEnd[i]], ease: "none", duration: 0.5 },
            i - 0.3,
          );
        });
        tl.set({}, {}, itinerary.length);

        return () => {
          drawn = null;
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} id="itinerary" className="relative scroll-mt-20 bg-ink text-white">
      {/* Each day's photo fills the screen behind the section, darkened so the
          map and text stay readable, and cross-fades as the days change. */}
      <div className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-svh overflow-hidden">
          {itinerary.map(
            (day, i) =>
              day.image && (
                <div
                  key={day.day}
                  data-day-photo={i}
                  data-state={cardState(i, 0)}
                  className="group absolute inset-0 opacity-0 transition-opacity duration-[1200ms] data-[state=active]:opacity-100 motion-reduce:transition-none"
                >
                  {/* A slow settle from a slight zoom gives the photo some life. */}
                  <Image
                    src={day.image.src}
                    alt={day.image.alt}
                    fill
                    sizes="100vw"
                    className="scale-110 object-cover transition-[scale] duration-[8000ms] ease-out group-data-[state=active]:scale-100 motion-reduce:scale-100 motion-reduce:transition-none"
                  />
                </div>
              ),
          )}
          {/* Phones get a lighter shade: there the photo is the whole scene. */}
          <div aria-hidden="true" className="absolute inset-0 bg-ink/50 md:bg-ink/75" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink"
          />
          {/* Photo credits (required by the CC licenses), above the shade. */}
          {itinerary.map(
            (day, i) =>
              day.image?.credit && (
                <p
                  key={day.day}
                  data-day-photo={i}
                  data-state={cardState(i, 0)}
                  className="absolute bottom-3 left-4 text-[10px] text-white/50 opacity-0 transition-opacity duration-[1200ms] data-[state=active]:opacity-100 md:text-xs"
                >
                  {t.itinerary.photoCredit} <span dir="ltr">{day.image.credit}</span>
                </p>
              ),
          )}
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pt-24 md:px-8 md:pt-32">
        <h2 className="text-4xl font-bold md:text-6xl">{t.itinerary.heading}</h2>
        <p className="mt-4 max-w-xl text-lg text-white/70">{t.itinerary.subtitle}</p>

        <div className="mt-10 grid gap-x-16 md:mt-4 md:grid-cols-[1.1fr_1fr]">
          {/* The map stays in view, below the header bar (h-20), while the day
              cards scroll past it. On desktop it fills its column, as wide as
              it can be without growing taller than the space under the bar.
              On phones it is a small floating panel in the top corner over the
              day's photo. There the sticky wrapper is as tall as the panel, so
              it lets go (and scrolls away) as the last day ends rather than
              lingering over the next section; the day list is pulled up by the
              same height (-mt-40 below) so the panel takes no room from it. */}
          <div className="sticky top-[5.25rem] z-10 h-40 self-start md:top-20 md:order-last md:flex md:h-[calc(100svh-5rem)] md:items-center">
            <div className="absolute end-0 top-0 rounded-2xl bg-ink/70 p-2.5 ring-1 ring-white/15 backdrop-blur-sm md:static md:w-full md:bg-transparent md:p-0 md:ring-0 md:backdrop-blur-none">
              <div
                className="relative mx-auto w-36 md:w-[min(100%,calc((100svh_-_7rem)*var(--map-ratio)))]"
                style={
                  {
                    aspectRatio: `${JERUSALEM_MAP.width} / ${JERUSALEM_MAP.height}`,
                    "--map-ratio": JERUSALEM_MAP.width / JERUSALEM_MAP.height,
                  } as React.CSSProperties
                }
              >
                <svg
                  viewBox={`0 0 ${JERUSALEM_MAP.width} ${JERUSALEM_MAP.height}`}
                  className="absolute inset-0 size-full"
                  aria-hidden="true"
                >
                  {/* Stroke widths are in map units, so the small phone map needs
                      them about three times wider to look the same. */}
                  <path
                    d={JERUSALEM_MAP.outline}
                    className="fill-white/[.04] stroke-white/25 [stroke-width:6] md:[stroke-width:2]"
                    strokeLinejoin="round"
                  />
                  {/* Faint full route underneath, the bright one draws over it. */}
                  <path
                    d={routePath}
                    fill="none"
                    className="stroke-white/15 [stroke-width:8] md:[stroke-width:3]"
                    strokeDasharray="2 10"
                    strokeLinecap="round"
                  />
                  <path
                    ref={routeRef}
                    d={routePath}
                    fill="none"
                    className="stroke-brand-cyan [stroke-width:12] md:[stroke-width:4]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Each stop is a zero-size box at its map point; the dot and its
                    label are positioned around it. */}
                {mapStops.map((stop) => (
                  <div
                    key={stop.id}
                    data-stop
                    data-state={stopState(stop, dayEnd[0])}
                    className="group absolute"
                    style={{
                      left: `${(stop.x / JERUSALEM_MAP.width) * 100}%`,
                      top: `${(stop.y / JERUSALEM_MAP.height) * 100}%`,
                    }}
                  >
                    <span className="absolute top-0 left-0 block size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35 transition-all duration-500 group-data-[state=active]:scale-150 group-data-[state=active]:bg-brand-cyan group-data-[state=visited]:bg-brand-cyan motion-reduce:transition-none md:size-3">
                      <span className="absolute inset-0 hidden animate-ping rounded-full bg-brand-cyan/60 group-data-[state=active]:block motion-reduce:animate-none" />
                    </span>
                    {/* The phone map is too small for every name: only the
                        current stop is labelled there. */}
                    <span
                      className={`absolute hidden text-[10px] whitespace-nowrap text-white/45 transition-colors group-data-[state=active]:block md:block duration-500 group-data-[state=active]:font-bold group-data-[state=active]:text-white group-data-[state=visited]:text-white/75 md:text-sm ${LABEL_POSITION[LABEL_SIDE[stop.id] ?? "left"]}`}
                    >
                      {t.itinerary.stops[stop.id]}
                    </span>
                  </div>
                ))}

                {/* The bus, centred on the tip of the route. Drawn facing right;
                    data-facing="left" mirrors it. */}
                <div
                  ref={busRef}
                  aria-hidden="true"
                  data-facing="right"
                  className="group/bus absolute"
                  style={{
                    left: `${(route[0].x / JERUSALEM_MAP.width) * 100}%`,
                    top: `${(route[0].y / JERUSALEM_MAP.height) * 100}%`,
                  }}
                >
                  <svg
                    viewBox="0 0 40 26"
                    className="absolute top-0 left-0 w-4 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_2px_4px_rgba(0,0,0,.6)] transition-[scale] duration-300 group-data-[facing=left]/bus:-scale-x-100 motion-reduce:transition-none md:w-7"
                  >
                    <rect x="1" y="2" width="38" height="17" rx="4" className="fill-brand-cyan stroke-ink" strokeWidth="1.5" />
                    <path d="M33 5h3.5a1.5 1.5 0 0 1 1.5 1.5V12h-5z" className="fill-ink/80" />
                    {[4, 11, 18, 25].map((x) => (
                      <rect key={x} x={x} y="5" width="5.5" height="6" rx="1" className="fill-ink/80" />
                    ))}
                    <rect x="1" y="14" width="38" height="1.5" className="fill-white/70" />
                    {[10, 30].map((cx) => (
                      <circle key={cx} cx={cx} cy="20" r="4" className="fill-ink stroke-white" strokeWidth="1.5" />
                    ))}
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <ol ref={listRef} className="relative -mt-40 md:mt-0">
            {itinerary.map((day, i) => {
              const localized = t.itinerary.days[i] ?? {
                title: day.title,
                places: day.places,
                text: day.text,
              };
              return (
                <li
                  key={day.day}
                  data-day-card
                  data-state={cardState(i, 0)}
                  className="flex min-h-[75svh] flex-col justify-center py-10 opacity-30 transition-opacity duration-700 data-[state=active]:opacity-100 motion-reduce:transition-none max-md:[text-shadow:0_2px_16px_rgba(0,0,0,.7)] md:min-h-[80svh]"
                >
                  <h3 className="text-3xl font-bold md:text-5xl">{localized.title}</h3>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {localized.places.map((place: string) => (
                      <li
                        key={place}
                        className="rounded-full border border-white/15 px-3 py-1 text-sm text-white/80"
                      >
                        {place}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/75">{localized.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
