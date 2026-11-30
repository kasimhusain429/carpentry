"use client";

import { useEffect, useRef } from "react";
import { brand, footer, nav } from "@/lib/content";
import { MOTION, gsap, registerGsap, seeded } from "../motion";
import { Lines } from "../ui";

/** A forest ridge silhouette (deterministic, so server and client agree). */
function ridgePath(): string {
  const W = 1440;
  const H = 360;
  const rnd = seeded(23);
  // A distant hill line with an irregular canopy: mostly low crowns, the odd tall conifer.
  const base = (x: number) => 215 + Math.sin(x / 260) * 30 + Math.sin(x / 97 + 1.3) * 10 + Math.sin(x / 560 + 0.4) * 62;
  const d: string[] = [`M0 ${H}`, `L0 ${base(0).toFixed(1)}`];
  let x = 0;
  while (x < W) {
    const step = 5 + rnd() * 9;
    const r = rnd();
    const h = r > 0.93 ? 26 + rnd() * 24 : r > 0.45 ? 4 + rnd() * 12 : rnd() * 4;
    d.push(`L${(x + step / 2).toFixed(1)} ${(base(x + step / 2) - h).toFixed(1)}`);
    d.push(`L${Math.min(W, x + step).toFixed(1)} ${base(Math.min(W, x + step)).toFixed(1)}`);
    x += step;
  }
  d.push(`L${W} ${H} Z`);
  return d.join(" ");
}

const RIDGE = ridgePath();

/** Reference footer: a silhouette rises, then a notched card of scattered links. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.fromTo(".foot__ridge", { yPercent: 40 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true } });
        gsap.fromTo(".foot__card", { y: () => window.innerHeight * 0.2 }, { y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top top", scrub: true } });
        gsap.fromTo(".foot__link", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.08, duration: 1.4, scrollTrigger: { trigger: ".foot__card", start: "top 60%" } });
        gsap.fromTo(".foot__orbit path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3, ease: "smooth", scrollTrigger: { trigger: ".foot__card", start: "top 60%" } });
        gsap.from(".foot__lead .lines__in, .foot__aside .lines__in", { yPercent: 115, stagger: 0.06, duration: 1.2, scrollTrigger: { trigger: ".foot__card", start: "top 55%" } });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={root} className="foot" id="contact" data-header="dark">
      <svg className="foot__ridge" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d={RIDGE} />
      </svg>
      <div className="foot__body">
        <div className="foot__card">
          <Lines lines={footer.lead} className="foot__lead" />
          <svg className="foot__orbit" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength={1} d="M1210 40 C 900 110, 720 60, 560 160 S 920 330, 1080 420 S 640 560, 300 470 S -40 330, 120 250" />
          </svg>
          <nav className="foot__links" aria-label="Footer">
            {nav.map((l, i) => (
              <a key={l.href} href={l.href} className={`foot__link foot__link--${i}`}>
                <span className="foot__plus" aria-hidden="true">
                  +
                </span>
                {l.label}
              </a>
            ))}
          </nav>
          <Lines lines={footer.aside} className="foot__aside" indents={[0, 1.4, 0.6]} />
          <div className="foot__base">
            <span>
              © {brand.year} {brand.name}
            </span>
            <a href={`mailto:${brand.email}`}>{brand.email}</a>
            <span>{footer.credit}</span>
          </div>
        </div>
        <div className="foot__bottom">
          <p className="foot__logo">
            <span className="sr-only">{brand.logo.join(" ")}</span>
            {brand.logo.map((w, i) => (
              <span key={w} className={`foot__logo-w foot__logo-w--${i}`} aria-hidden="true">
                {w}
              </span>
            ))}
          </p>
          <p className="foot__summary">{brand.summary}</p>
          <a className="foot__top" href="#top">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
