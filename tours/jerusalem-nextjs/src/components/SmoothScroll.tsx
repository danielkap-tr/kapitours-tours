"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
// Disabled when the visitor asks for reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Anchor links (#lead, #itinerary) scroll smoothly too. Lenis honours the
    // targets' scroll-margin-top (scroll-mt-20), which clears the header bar.
    // lerp below the 0.1 default makes the wheel glide a little longer and
    // softer. Touch keeps the phone's own native scrolling.
    const lenis = new Lenis({ anchors: true, lerp: 0.075 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
