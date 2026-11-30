"use client";

import { useEffect, useRef } from "react";
import { enquiry } from "@/lib/content";
import { createQuad, THREE } from "../gl/quad";
import { HAZE } from "../gl/shaders";
import { MOTION, gsap, registerGsap } from "../motion";
import { Chars, Lines } from "../ui";
import EnquiryForm from "./EnquiryForm";

/** Reference "admission": a giant soft word over drifting daylight, then the form. */
export default function Enquiry() {
  const root = useRef<HTMLElement>(null);
  const hazeCanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = hazeCanvas.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = new THREE.Vector2(0.5, 0.5);
    const target = { x: 0.5, y: 0.5 };
    const uniforms = { uLevel: { value: 1 }, uMouse: { value: mouse } };
    const quad = createQuad({
      canvas,
      fragmentShader: HAZE,
      uniforms,
      maxDpr: 0.75,
      animate: !reduce,
      onFrame: (dt) => {
        const k = Math.min(1, dt * 1.5);
        mouse.x += (target.x - mouse.x) * k;
        mouse.y += (target.y - mouse.y) * k;
      },
    });
    if (!quad) return;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (!r.height) return;
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      quad.dispose();
    };
  }, []);

  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.fromTo(
          ".enquiry__word",
          { "--blur": "26px", opacity: 0.35, yPercent: 35 },
          { "--blur": "2px", opacity: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 5%", scrub: true } },
        );
        gsap.from(".enquiry__title .lines__in", { yPercent: 115, stagger: 0.1, duration: 1.2, scrollTrigger: { trigger: ".enquiry__title", start: "top 85%" } });
        gsap.utils.toArray<HTMLElement>(".form__row, .form__end").forEach((row) => {
          gsap.from(row, { y: 40, opacity: 0, duration: 1.2, scrollTrigger: { trigger: row, start: "top 92%" } });
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="enquiry" id="enquiry" data-header="dark">
      <div className="sticky-bg" aria-hidden="true">
        <canvas ref={hazeCanvas} className="enquiry__haze" />
      </div>
      <p className="enquiry__word" aria-hidden="true">
        <Chars text={enquiry.word} />
      </p>
      <div className="enquiry__inner">
        <Lines as="h2" lines={enquiry.intro} className="enquiry__title" indents={[0, 1.2]} />
        <EnquiryForm />
      </div>
    </section>
  );
}
