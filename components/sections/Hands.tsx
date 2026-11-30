"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { hands } from "@/lib/content";
import { unsplashUrl } from "@/lib/unsplash-loader";
import { createQuad, loadTexture, texSize, THREE } from "../gl/quad";
import { RELIEF } from "../gl/shaders";
import { DESKTOP, MOTION, gsap, registerGsap, SplitText } from "../motion";
import { Lines } from "../ui";

/**
 * Reference "formed by people": a dark, lit end-grain ground; a small circular
 * portrait that opens into an arch; then the statement about the workshop.
 */
export default function Hands() {
  const root = useRef<HTMLElement>(null);
  const reliefCanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = reliefCanvas.current;
    if (!canvas) return;
    let disposed = false;
    const mouse = new THREE.Vector2(0.5, 0.6);
    const target = { x: 0.5, y: 0.6 };
    const uniforms = {
      uTex: { value: null as THREE.Texture | null },
      uTexSize: { value: new THREE.Vector2(1, 1) },
      uStrength: { value: 11 },
      uSpot: { value: 1.6 },
      uLevel: { value: 0 },
      uBase: { value: new THREE.Vector3(0.085, 0.066, 0.052) },
      uMouse: { value: mouse },
    };
    const quad = createQuad({
      canvas,
      fragmentShader: RELIEF,
      uniforms,
      maxDpr: 1,
      onFrame: (dt) => {
        const k = Math.min(1, dt * 2.5);
        mouse.x += (target.x - mouse.x) * k;
        mouse.y += (target.y - mouse.y) * k;
      },
    });
    if (!quad) return;
    loadTexture(unsplashUrl(hands.grain, 1600, { q: 70 }), true)
      .then((tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        uniforms.uTex.value = tex;
        uniforms.uTexSize.value = texSize(tex);
        gsap.to(uniforms.uLevel, { value: 1, duration: 2, ease: "smooth" });
      })
      .catch(() => {});
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (!r.height) return;
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      disposed = true;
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
      mm.add({ motion: MOTION, desktop: DESKTOP }, (c) => {
        const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        gsap.from(".hands__title .lines__in", {
          yPercent: 115,
          stagger: 0.12,
          duration: 1.4,
          scrollTrigger: { trigger: ".hands__title", start: "top 85%" },
        });

        const split = SplitText.create(".hands__body", { aria: "none", type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, { yPercent: 110, stagger: 0.09, duration: 1.3, scrollTrigger: { trigger: ".hands__body", start: "top 85%", refreshPriority: -1 } });
        gsap.from(".hands__aside .lines__in", { yPercent: 115, stagger: 0.08, duration: 1.1, scrollTrigger: { trigger: ".hands__aside", start: "top 90%", refreshPriority: -1 } });

        if (!desktop) {
          gsap.from(".hands__portrait", {
            clipPath: "circle(18% at 50% 60%)",
            duration: 1.8,
            ease: "smooth",
            scrollTrigger: { trigger: ".hands__portrait", start: "top 85%" },
          });
          return () => split.revert();
        }

        el.classList.add("is-anim");
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: ".hands__pin", start: "top top", end: "+=150%", scrub: 1, pin: true, anticipatePin: 1 },
          })
          .fromTo(
            ".hands__portrait",
            { width: "13vw", height: "13vw", borderRadius: "6.5vw 6.5vw 6.5vw 6.5vw", top: "72%" },
            { width: "34vw", height: "84vh", borderRadius: "17vw 17vw 0vw 0vw", top: "58%", duration: 1, ease: "smooth" },
            0.12,
          )
          .fromTo(".hands__portrait-img", { scale: 1.7 }, { scale: 1, duration: 1.1 }, 0.05)
          .to(".hands__title", { yPercent: -70, opacity: 0, duration: 0.55 }, 0.18)
          .to({}, { duration: 0.2 });

        return () => {
          el.classList.remove("is-anim");
          split.revert();
        };
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hands notch-up" id="workshop" data-header="light">
      <div className="sticky-bg" aria-hidden="true">
        <canvas ref={reliefCanvas} className="hands__relief" />
      </div>
      <div className="hands__pin">
        <Lines as="h2" lines={hands.title} className="hands__title" indents={[0, 1.6, 2.2]} />
        <div className="hands__portrait">
          <div className="hands__portrait-img">
            <Image src={hands.portrait.src} alt={hands.portrait.alt} fill sizes="(min-width: 1024px) 34vw, 80vw" />
          </div>
        </div>
      </div>
      <div className="hands__text">
        <p className="hands__body">{hands.body}</p>
        <Lines lines={hands.aside} className="hands__aside t-up-label" />
      </div>
    </section>
  );
}
