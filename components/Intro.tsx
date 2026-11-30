"use client";

import { useEffect, useRef } from "react";
import { brand } from "@/lib/content";
import { gsap, registerGsap } from "./motion";

/**
 * Loading veil: the stacked logo over walnut with a hairline progress rule.
 * Lifts once fonts and the hero texture are ready (or after a timeout), then
 * announces `intro:done` so the hero can run its entrance.
 */
export default function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finish = () => {
      el.style.display = "none";
      document.documentElement.classList.remove("is-loading");
      window.__introDone = true;
      window.dispatchEvent(new Event("intro:done"));
    };

    if (window.__introDone) {
      finish();
      return;
    }

    const bar = gsap.fromTo(el.querySelector(".intro__bar"), { scaleX: 0 }, { scaleX: 0.72, duration: 1.8, ease: "smooth" });
    gsap.fromTo(el.querySelectorAll(".intro__word > span"), { yPercent: 110 }, { yPercent: 0, stagger: 0.08, duration: 1.1, ease: "cubic", delay: 0.1 });

    const heroReady = new Promise<void>((resolve) => {
      if (window.__heroReady) resolve();
      else window.addEventListener("hero:ready", () => resolve(), { once: true });
    });
    const fonts = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
    const ready = Promise.race([Promise.all([heroReady, fonts]), new Promise((r) => setTimeout(r, 4500))]);
    const minTime = new Promise((r) => setTimeout(r, reduce ? 0 : 1500));

    Promise.all([ready, minTime]).then(() => {
      if (cancelled) return;
      if (reduce) {
        gsap.to(el, { opacity: 0, duration: 0.4, onComplete: finish });
        return;
      }
      bar.kill();
      gsap
        .timeline({ onComplete: finish })
        .to(el.querySelector(".intro__bar"), { scaleX: 1, duration: 0.45, ease: "fast" })
        .to(el.querySelectorAll(".intro__word > span"), { yPercent: -110, stagger: 0.05, duration: 0.7, ease: "cubicIn" }, "+=0.05")
        .to(el.querySelector(".intro__bar"), { opacity: 0, duration: 0.3 }, "<")
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.15, ease: "smoothAlt" }, "-=0.35");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="intro__logo">
        {brand.logo.map((w, i) => (
          <span key={w} className={`intro__word intro__word--${i}`}>
            <span>{w}</span>
          </span>
        ))}
      </div>
      <div className="intro__bar" />
    </div>
  );
}
