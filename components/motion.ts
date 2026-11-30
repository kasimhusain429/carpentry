"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import type Lenis from "lenis";

let registered = false;

/** Register plugins and the reference site's easing curves once. */
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create("cubic", ".35,.35,0,1");
  CustomEase.create("cubicIn", ".69,0,0,1");
  CustomEase.create("fast", ".2,.75,.35,1");
  CustomEase.create("smooth", ".5,0,.3,1");
  CustomEase.create("smoothAlt", ".6,0,.05,1");
  gsap.defaults({ ease: "cubic", duration: 0.9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __ST?: typeof ScrollTrigger }).__ST = ScrollTrigger;
  }
  registered = true;
}

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 1024px)";

declare global {
  interface Window {
    __lenis?: Lenis;
    __introDone?: boolean;
    __heroReady?: boolean;
  }
}

/** Scroll smoothly (through Lenis when active) to an in-page anchor. */
export function scrollToHash(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/** Run a callback once the intro veil has lifted. */
export function onIntroDone(cb: () => void): () => void {
  if (window.__introDone) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("intro:done", handler, { once: true });
  return () => window.removeEventListener("intro:done", handler);
}

/** Deterministic pseudo-random so scattered letters look the same each visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export { gsap, ScrollTrigger, SplitText };
