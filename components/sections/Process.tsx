"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { process } from "@/lib/content";
import { MOTION, gsap, registerGsap, seeded } from "../motion";
import { Chars } from "../ui";

/**
 * Reference "updates": scattered letters settle into a word, and a three-image
 * strip steps through the workshop's stages with a numbered pager.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const stages = process.stages;
  const n = stages.length;
  const stage = stages[active];
  const left = (active - 1 + n) % n;
  const right = (active + 1) % n;

  const select = (i: number, focus = false) => {
    if (i !== active) {
      setPrev(active);
      setActive(i);
    }
    if (focus) tabs.current[i]?.focus();
  };

  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const chars = gsap.utils.toArray<HTMLElement>(".process__word .ch");
        const rnd = seeded(11);
        const sc = chars.map(() => ({ x: rnd() - 0.5, y: rnd() - 0.5, r: rnd() - 0.5 }));
        gsap.fromTo(
          chars,
          {
            x: (i: number) => sc[i].x * window.innerWidth * 0.6,
            y: (i: number) => sc[i].y * window.innerHeight * 0.5 - window.innerHeight * 0.12,
            rotation: (i: number) => sc[i].r * 150,
            opacity: 0,
            filter: "blur(16px)",
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 1,
            filter: "blur(0px)",
            stagger: 0.03,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%", end: "top 15%", scrub: 1 },
          },
        );
        gsap.from(".process__subtitle", { opacity: 0, y: 20, duration: 1.2, scrollTrigger: { trigger: ".process__subtitle", start: "top 90%" } });
        gsap.from(".process__gallery > *", {
          y: (i: number) => [140, 80, 180][i] ?? 100,
          opacity: 0,
          duration: 1.6,
          stagger: 0.1,
          scrollTrigger: { trigger: ".process__gallery", start: "top 92%" },
        });
        gsap.fromTo(".process__pager", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, scrollTrigger: { trigger: ".process__pager", start: "top 95%" } });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="process" id="process" data-header="dark">
      <h2 className="process__word">
        <span className="sr-only">{process.word}</span>
        <Chars text={process.word} />
      </h2>
      <p className="process__subtitle">{process.subtitle}</p>

      <div className="process__gallery">
        <figure className="process__side process__side--l" aria-hidden="true">
          <Image key={`l${left}`} className="process__fade" src={stages[left].src} alt="" fill sizes="(min-width: 1024px) 22vw, 30vw" />
        </figure>
        <figure className="process__main">
          {stages.map((s, i) => (
            <Image
              key={s.src}
              className={`process__img ${i === active ? "is-active" : ""} ${i === prev ? "is-prev" : ""}`}
              src={s.src}
              alt={i === active ? s.alt : ""}
              fill
              sizes="(min-width: 1024px) 44vw, 90vw"
            />
          ))}
        </figure>
        <figure className="process__side process__side--r" aria-hidden="true">
          <Image key={`r${right}`} className="process__fade" src={stages[right].src} alt="" fill sizes="(min-width: 1024px) 22vw, 30vw" />
        </figure>
      </div>

      <div className="process__info" id="process-panel" role="tabpanel" aria-live="polite">
        <p className="process__status">Stage</p>
        <p key={active} className="process__title">
          Stage {stage.n} – {stage.title}
        </p>
        <p className="process__caption">{stage.caption}</p>
      </div>

      <div
        className="process__pager"
        role="tablist"
        aria-label="Workshop stages"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            select((active + 1) % n, true);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            select((active - 1 + n) % n, true);
          }
        }}
      >
        {stages.map((s, i) => (
          <button
            key={s.title}
            ref={(b) => {
              tabs.current[i] = b;
            }}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls="process-panel"
            tabIndex={i === active ? 0 : -1}
            aria-label={`Stage ${i + 1}: ${s.title}`}
            className={i === active ? "is-active" : ""}
            onClick={() => select(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}
