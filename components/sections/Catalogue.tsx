"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { catalogue } from "@/lib/content";
import { MOTION, gsap, registerGsap, SplitText } from "../motion";
import { Btn, Lines } from "../ui";

/** Faint workshop drawing: a cabinet elevation with dimensions and a room plan. */
function Drawing() {
  return (
    <svg className="catalogue__drawing" viewBox="0 0 1440 1400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="dw">
        <rect x="840" y="160" width="440" height="600" pathLength={1} />
        <path pathLength={1} d="M840 205 H1280 M840 715 H1280 M1060 205 V715" />
        <path pathLength={1} d="M860 225 H1040 V695 H860 Z M1080 225 H1260 V695 H1080 Z" />
        <path pathLength={1} d="M1030 440 V480 M1090 440 V480" />
        <path pathLength={1} d="M840 118 H1280 M840 104 V150 M1280 104 V150 M832 126 L848 110 M1272 126 L1288 110" />
        <path pathLength={1} d="M1330 160 V760 M1316 160 H1352 M1316 760 H1352 M1322 168 L1338 152 M1322 768 L1338 752" />
        <circle pathLength={1} cx="760" cy="790" r="26" />
        <path pathLength={1} d="M734 790 H786 M760 764 V816" />
      </g>
      <g className="dw" transform="translate(-70 230) scale(0.82)">
        <path pathLength={1} d="M120 840 H660 V1250 H120 Z" />
        <path pathLength={1} d="M112 832 H668 V1258 H112 Z" />
        <path pathLength={1} d="M140 860 H640 V920 H140 Z" />
        <path pathLength={1} d="M660 1150 H560 M560 1150 A100 100 0 0 1 660 1050" />
        <path pathLength={1} d="M120 1320 H660 M120 1306 V1334 M660 1306 V1334" />
      </g>
      <g className="dw dw--dash">
        <path d="M840 360 H1280 M840 515 H1280" />
        <path d="M1040 225 L860 460 L1040 695 M1080 225 L1260 460 L1080 695" />
        <path className="dw--centre" d="M1060 90 V830" />
      </g>
      <g className="dw dw--dash" transform="translate(-70 230) scale(0.82)">
        <path d="M265 860 V920 M390 860 V920 M515 860 V920" />
      </g>
    </svg>
  );
}

/** A small hand-plane line drawing (stands in for the reference's boat sketch). */
function Plane() {
  return (
    <svg className="catalogue__plane" viewBox="0 0 160 90" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round">
        <path pathLength={1} d="M8 70 H150 L143 58 H18 Z" />
        <path pathLength={1} d="M30 58 C26 40 34 26 50 24 C60 23 64 32 62 40 L58 58" />
        <path pathLength={1} d="M118 58 C114 48 120 42 128 44 C134 46 134 54 130 58" />
        <path pathLength={1} d="M78 58 L96 18 L104 21 L88 58" />
        <path pathLength={1} d="M96 18 C104 4 124 4 124 16 C124 26 110 26 112 18" />
        <path pathLength={1} d="M2 76 H156" />
      </g>
    </svg>
  );
}

/** Reference "you won't find them on a map": the bespoke, made-for-one-room promise. */
export default function Catalogue() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const reveal = (sel: string, start = "top 85%") =>
          gsap.from(`${sel} .lines__in`, {
            yPercent: 115,
            stagger: 0.09,
            duration: 1.3,
            scrollTrigger: { trigger: sel, start },
          });
        reveal(".catalogue__title");
        reveal(".catalogue__subtitle");
        reveal(".catalogue__cta .cta-label");

        const split = SplitText.create(".catalogue__text", { aria: "none", type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 110,
          stagger: 0.07,
          duration: 1.1,
          scrollTrigger: { trigger: ".catalogue__text", start: "top 88%" },
        });

        gsap.fromTo(".catalogue__cta .btn", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, scrollTrigger: { trigger: ".catalogue__cta", start: "top 85%" } });

        gsap.fromTo(
          ".catalogue__drawing [pathLength]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, ease: "none", stagger: 0.04, scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 60%", scrub: 1 } },
        );
        gsap.fromTo(".catalogue__drawing .dw--dash", { opacity: 0 }, { opacity: 1, scrollTrigger: { trigger: el, start: "top 40%", end: "center center", scrub: true } });
        gsap.to(".catalogue__drawing", { yPercent: -8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });

        gsap.fromTo(
          ".catalogue__plane [pathLength]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 2.2, stagger: 0.12, ease: "smooth", scrollTrigger: { trigger: ".catalogue__plane", start: "top 88%" } },
        );

        gsap.fromTo(
          ".catalogue__offcut",
          { yPercent: -40, rotation: -30 },
          { yPercent: 160, rotation: 140, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 } },
        );

        return () => split.revert();
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="catalogue notch-down" id="catalogue" data-header="dark">
      <Drawing />
      <div className="catalogue__grid">
        <Lines as="h2" lines={catalogue.title} className="catalogue__title" indents={[0.3, 1.5, 0]} />
        <figure className="catalogue__offcut" aria-hidden="true">
          <Image src={catalogue.offcut.src} alt="" fill sizes="(min-width: 1024px) 16vw, 30vw" />
        </figure>
        <Lines lines={catalogue.subtitle} className="catalogue__subtitle" />
        <div className="catalogue__body">
          <Plane />
          <p className="catalogue__text">{catalogue.body}</p>
        </div>
        <div className="catalogue__cta">
          <Lines lines={catalogue.cta} className="cta-label" indents={[0, 1.1]} />
          <Btn href="#enquiry" variant="dark">
            {catalogue.button}
          </Btn>
        </div>
      </div>
    </section>
  );
}
