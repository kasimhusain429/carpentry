"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, onIntroDone, registerGsap, scrollToHash } from "./motion";

/**
 * Lenis smooth scrolling driven by GSAP's ticker so ScrollTrigger scrubs stay in
 * lockstep. Also routes in-page anchor clicks through Lenis.
 */
export default function SmoothScroll() {
  useEffect(() => {
    registerGsap();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | undefined;
    const tick = (time: number) => lenis?.raf(time * 1000);

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (!window.__introDone) lenis.stop();
    }

    const offIntro = onIntroDone(() => {
      lenis?.start();
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href") ?? "";
      if (hash.length < 2) return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      e.preventDefault();
      lenis?.start();
      scrollToHash(hash);
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    // Grid maths in CSS and JS share one width (excludes the scrollbar).
    const setVw = () => document.documentElement.style.setProperty("--vw", `${document.documentElement.clientWidth / 100}px`);
    setVw();
    window.addEventListener("resize", setVw);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      offIntro();
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", setVw);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      window.__lenis = undefined;
    };
  }, []);

  return null;
}
