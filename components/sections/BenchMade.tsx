"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { benchMade, fit, furniture } from "@/lib/content";
import { DESKTOP, MOTION, gsap, registerGsap, seeded, SplitText } from "../motion";
import { Btn, Chars, Lines } from "../ui";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const PEEL_START = 4.4;
const PEEL = 1.3;

/**
 * Reference "origin objects" → "connection": scattered letters assemble into
 * "Bench Made", furniture rises between the words, gathers into a deck that is
 * dealt one card at a time, and the last piece opens onto the room it was made for.
 */
export default function BenchMade() {
  const root = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const section = el.querySelector<HTMLElement>(".bench");

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION, desktop: DESKTOP }, (c) => {
        const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        // "The Fit" paragraphs: words darken as they are read.
        const split = SplitText.create(".fit__p", { aria: "none", type: "words", wordsClass: "fit__w" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".fit", start: "top 72%", end: "bottom 75%", scrub: true, refreshPriority: -1 } },
        );

        if (!desktop) {
          gsap.from(".bench__w .ch", {
            yPercent: 70,
            opacity: 0,
            stagger: 0.04,
            duration: 1.3,
            scrollTrigger: { trigger: ".bench__title", start: "top 85%" },
          });
          gsap.from(".bench__card", { y: 60, opacity: 0, stagger: 0.1, duration: 1.2, scrollTrigger: { trigger: ".bench__cards", start: "top 85%" } });
          return () => split.revert();
        }

        section?.classList.add("is-anim");
        const cards = gsap.utils.toArray<HTMLElement>(".bench__card");
        const chars = gsap.utils.toArray<HTMLElement>(".bench__w .ch");
        const rnd = seeded(7);
        const scatter = chars.map(() => ({ x: rnd() - 0.5, y: rnd() - 0.5, r: rnd() - 0.5 }));
        const labels = [".bench__left", ".bench__right", ".bench__note", ".bench__btn", ".bench__name", ".bench__count"];

        const cw = () => Math.min(window.innerWidth * 0.3, window.innerHeight * 0.46);
        const ROW = 0.34;
        const rowGap = 14;
        const rowX = (i: number) => (i - (cards.length - 1) / 2) * (cw() * ROW + rowGap);
        const rowHalf = () => (cards.length * cw() * ROW + (cards.length - 1) * rowGap) / 2;
        const depthY = (d: number) => -d * window.innerHeight * 0.026;
        const wordGap = () => {
          const l = el.querySelector(".bench__w--l")?.getBoundingClientRect();
          const r = el.querySelector(".bench__w--r")?.getBoundingClientRect();
          return l && r ? r.left - l.right : 0;
        };
        const cardInsets = () => {
          const w = cw();
          const h = (w * 4) / 3;
          const x = (document.documentElement.clientWidth - w) / 2;
          const y = (window.innerHeight - h) / 2;
          return { t: y, r: x, b: y, l: x };
        };

        gsap.set(".bench__room", { autoAlpha: 0 });
        gsap.set(labels, { autoAlpha: 0 });
        gsap.set(".bench__fit .ch", { yPercent: 100, opacity: 0 });
        gsap.set(".bench__fitlabel .lines__in", { yPercent: 115 });

        let shown = 0;
        const show = (i: number) => {
          if (i === shown) return;
          shown = i;
          const f = furniture[i];
          if (nameRef.current) {
            nameRef.current.textContent = `(${f.numeral}) ${f.name}`;
            gsap.fromTo(nameRef.current, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7 });
          }
          if (countRef.current) countRef.current.textContent = String(i + 1);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".bench__pin",
            start: "top top",
            end: "+=720%",
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const time = self.progress * (self.animation?.duration() ?? 1);
              // Header reads light ink while the room photograph fills the screen.
              const open = time > PEEL_START + (cards.length - 1) * PEEL + 0.5 ? "light" : "dark";
              if (section && section.dataset.header !== open) {
                section.dataset.header = open;
                window.dispatchEvent(new CustomEvent("header-theme", { detail: open }));
              }
              let i = 0;
              for (let k = 0; k < cards.length - 1; k++) if (time > PEEL_START + k * PEEL + 0.45) i = k + 1;
              show(i);
            },
          },
        });

        // 1. Letters fly in and settle.
        tl.fromTo(
          chars,
          {
            x: (i: number) => scatter[i].x * window.innerWidth * 0.55,
            y: (i: number) => scatter[i].y * window.innerHeight * 0.75,
            rotation: (i: number) => scatter[i].r * 140,
            opacity: 0,
            filter: "blur(16px)",
          },
          { x: 0, y: 0, rotation: 0, opacity: 1, filter: "blur(0px)", duration: 1.4, stagger: 0.035, ease: "power2.out" },
          0,
        );

        // 2. Words part; the pieces rise into the gap.
        tl.to(".bench__w--l", { x: () => -(rowHalf() + 28 - wordGap() / 2), duration: 1.1, ease: "power1.inOut" }, 1.45).to(
          ".bench__w--r",
          { x: () => rowHalf() + 28 - wordGap() / 2, duration: 1.1, ease: "power1.inOut" },
          1.45,
        );
        cards.forEach((card, i) => {
          tl.fromTo(
            card,
            { x: () => rowX(i), y: () => window.innerHeight * 0.8, scale: ROW, rotation: 0 },
            { y: () => (i % 2 ? 1 : -1) * window.innerHeight * 0.012, duration: 1.0, ease: "power2.out" },
            1.6 + i * 0.12,
          );
        });

        // 3. Gather into a deck; supporting copy arrives.
        tl.to([".bench__w--l", ".bench__w--r"], { opacity: 0, filter: "blur(12px)", duration: 0.8 }, 3.0);
        cards.forEach((card, i) => {
          tl.to(card, { x: 0, y: () => depthY(i), scale: 1 - i * 0.045, duration: 1.0, ease: "power2.inOut" }, 3.0 + (cards.length - 1 - i) * 0.06);
        });
        tl.to(labels, { autoAlpha: 1, duration: 0.5, stagger: 0.05 }, 3.7);

        // 4. Deal the deck one piece at a time.
        for (let k = 0; k < cards.length - 1; k++) {
          const t = PEEL_START + k * PEEL;
          tl.to(cards[k], { y: () => -window.innerHeight * 1.2, rotation: -9, duration: 0.9, ease: "power2.in" }, t);
          for (let j = k + 1; j < cards.length; j++) {
            tl.to(cards[j], { y: () => depthY(j - k - 1), scale: 1 - (j - k - 1) * 0.045, duration: 0.7, ease: "power2.inOut" }, t + 0.25);
          }
        }

        // 5. The last piece opens onto its room.
        const endT = PEEL_START + (cards.length - 1) * PEEL + 0.1;
        tl.set(".bench__room", { autoAlpha: 1 }, endT)
          .fromTo(
            ".bench__room",
            {
              "--it": () => `${cardInsets().t}px`,
              "--ir": () => `${cardInsets().r}px`,
              "--ib": () => `${cardInsets().b}px`,
              "--il": () => `${cardInsets().l}px`,
              "--rad": "6px",
            },
            { "--it": "0px", "--ir": "0px", "--ib": "0px", "--il": "0px", "--rad": "0px", duration: 1.2, ease: "smooth" },
            endT,
          )
          .fromTo(".bench__room-img", { scale: 1.3 }, { scale: 1, duration: 1.7 }, endT)
          .to(cards[cards.length - 1], { scale: 0.56, duration: 1.2, ease: "smooth" }, endT)
          .to(labels, { autoAlpha: 0, duration: 0.4 }, endT)
          .to(".bench__fit .ch", { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.8, ease: "power2.out" }, endT + 0.6)
          .to(".bench__fitlabel .lines__in", { yPercent: 0, stagger: 0.08, duration: 0.6 }, endT + 0.9)
          .to({}, { duration: 0.6 });

        return () => {
          section?.classList.remove("is-anim");
          if (section) section.dataset.header = "dark";
          split.revert();
        };
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const first = furniture[0];

  return (
    <div ref={root} className="bench-wrap">
      <section className="bench" id="furniture" data-header="dark">
        <div className="bench__pin">
          <h2 className="bench__title">
            <span className="sr-only">{benchMade.words.join(" ")}</span>
            <span className="bench__w bench__w--l">
              <Chars text={benchMade.words[0]} />
            </span>
            <span className="bench__w bench__w--r">
              <Chars text={benchMade.words[1]} />
            </span>
          </h2>

          <div className="bench__room">
            <div className="bench__room-img">
              <Image src={fit.room.src} alt={fit.room.alt} fill sizes="100vw" />
            </div>
            <h3 className="bench__fit">
              <span className="sr-only">{fit.title}</span>
              <Chars text={fit.title} />
            </h3>
            <Lines lines={fit.label} className="bench__fitlabel cta-label" indents={[0, 1.2, 0.4]} />
          </div>

          <div className="bench__cards">
            {furniture.map((f, i) => (
              <figure key={f.src} className="bench__card" style={{ "--k": i } as Vars}>
                <div className="bench__card-img">
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 32vw, 72vw" />
                </div>
                <figcaption className="bench__card-cap">
                  ({f.numeral}) {f.name}
                </figcaption>
              </figure>
            ))}
          </div>

          <Lines lines={benchMade.left} className="bench__left t-up-label" />
          <Lines lines={benchMade.right} className="bench__right t-up-label" />
          <p className="bench__note">{benchMade.note}</p>
          <Btn href="#enquiry" className="bench__btn" variant="dark">
            {benchMade.button}
          </Btn>
          <p className="bench__name" ref={nameRef} aria-live="polite">
            ({first.numeral}) {first.name}
          </p>
          <p className="bench__count" aria-hidden="true">
            <span ref={countRef}>1</span>/{furniture.length}
          </p>
        </div>
      </section>

      <section className="fit" aria-label={fit.title} data-header="dark">
        {fit.paragraphs.map((p, i) => (
          <p key={i} className={`fit__p fit__p--${i}`}>
            {p}
          </p>
        ))}
      </section>
    </div>
  );
}
