"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { hero } from "@/lib/content";
import { unsplashUrl } from "@/lib/unsplash-loader";
import { createQuad, loadTexture, THREE } from "../gl/quad";
import { HERO_SLICE } from "../gl/shaders";
import { DESKTOP, MOTION, gsap, onIntroDone, registerGsap } from "../motion";
import { Btn, Chars, Lines } from "../ui";

/**
 * Reference "welcome": staggered display headline around a lit centrepiece,
 * two tilted preview cards, and a dark horizon that rises on scroll.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const gl = useRef({
    reveal: { value: 0 },
    spin: { base: 0, scroll: 0 },
  });

  // WebGL centrepiece
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const state = gl.current;
    const ready = () => {
      if (window.__heroReady) return;
      window.__heroReady = true;
      window.dispatchEvent(new Event("hero:ready"));
    };

    const mouse = new THREE.Vector2(0.28, 0.82);
    const target = { x: 0.28, y: 0.82 };
    const uniforms = {
      uTex: { value: null as THREE.Texture | null },
      uTexel: { value: new THREE.Vector2(1 / 1400, 1 / 1400) },
      uSpin: { value: 0 },
      uReveal: state.reveal,
      uReady: { value: 0 },
      uMouse: { value: mouse },
    };
    const quad = createQuad({
      canvas,
      fragmentShader: HERO_SLICE,
      uniforms,
      maxDpr: 2,
      onFrame: (dt) => {
        const k = Math.min(1, dt * 3);
        mouse.x += (target.x - mouse.x) * k;
        mouse.y += (target.y - mouse.y) * k;
        state.spin.base += dt * 0.03;
        uniforms.uSpin.value = state.spin.base + state.spin.scroll;
      },
    });

    if (!quad) {
      canvas.parentElement?.setAttribute("data-gl", "off");
      ready();
      return;
    }

    loadTexture(unsplashUrl(hero.slice.src, 1400, { h: 1400, q: 80 }))
      .then((tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        uniforms.uTex.value = tex;
        const img = tex.image as { width: number; height: number };
        uniforms.uTexel.value.set(1 / img.width, 1 / img.height);
        uniforms.uReady.value = 1;
        quad.invalidate();
      })
      .catch(() => canvas.parentElement?.setAttribute("data-gl", "off"))
      .finally(ready);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tilt = tiltRef.current;
    const rx = tilt && !reduce ? gsap.quickTo(tilt, "rotationX", { duration: 1.4, ease: "power3" }) : null;
    const ry = tilt && !reduce ? gsap.quickTo(tilt, "rotationY", { duration: 1.4, ease: "power3" }) : null;

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
      rx?.(-(e.clientY / window.innerHeight - 0.5) * 16);
      ry?.((e.clientX / window.innerWidth - 0.5) * 20);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      disposed = true;
      window.removeEventListener("pointermove", onMove);
      quad.dispose();
    };
  }, []);

  // Entrance + scroll choreography
  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const state = gl.current;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION, desktop: DESKTOP }, (c) => {
        const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
        if (!motion) {
          state.reveal.value = 1;
          return;
        }

        const chars = gsap.utils.toArray<HTMLElement>(".hero__line .ch");
        gsap.set(chars, { yPercent: 70, rotationX: -80, opacity: 0, transformPerspective: 700, transformOrigin: "50% 100%" });
        gsap.set(".hero__card", { opacity: 0, xPercent: (i: number) => (i ? 70 : -70), rotation: (i: number) => (i ? 26 : -26) });
        gsap.set(".hero__meta .lines__in, .hero__cta .lines__in", { yPercent: 115 });
        gsap.set(".hero__btn", { opacity: 0, y: 24 });
        gsap.set(".hero__orbit path", { strokeDashoffset: 1 });

        const intro = gsap
          .timeline({ paused: true })
          .to(chars, { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.7, stagger: 0.045, ease: "cubic" })
          .to(state.reveal, { value: 1, duration: 2.6, ease: "smooth" }, 0.15)
          .to(".hero__card", { opacity: 1, xPercent: 0, rotation: 0, duration: 1.9, stagger: 0.12, ease: "cubic" }, 0.35)
          .to(".hero__meta .lines__in, .hero__cta .lines__in", { yPercent: 0, duration: 1.2, stagger: 0.05 }, 0.75)
          .to(".hero__btn", { opacity: 1, y: 0, duration: 1.1 }, 1.05)
          .to(".hero__orbit path", { strokeDashoffset: 0, duration: 3, ease: "smooth" }, 0.4);
        const off = onIntroDone(() => intro.play());

        // The dark horizon rises while the hero holds; the centrepiece turns.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: desktop ? "+=90%" : "+=70%",
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(".hero__arc", { y: () => -(window.innerHeight + window.innerWidth * 0.17) }, 0)
          .to(".hero__line--0", { yPercent: -55 }, 0)
          .to(".hero__line--1", { yPercent: -30 }, 0)
          .to(".hero__disc", { yPercent: -10, scale: 0.92 }, 0)
          .to(state.spin, { scroll: 1.2 }, 0)
          .to(".hero__card--0", { xPercent: -45, yPercent: -25, rotation: -16 }, 0)
          .to(".hero__card--1", { xPercent: 45, yPercent: -25, rotation: 16 }, 0)
          .to(".hero__meta", { opacity: 0, duration: 0.35 }, 0)
          .to(".hero__orbit", { opacity: 0, duration: 0.5 }, 0.2);

        return () => {
          off();
          intro.kill();
        };
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hero" id="top" data-header="light">
      <div className="hero__bg" aria-hidden="true" />
      <div className="hero__arc" aria-hidden="true" />
      <svg className="hero__orbit" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M1230 -40 C 1080 120, 860 250, 690 430 S 360 820, 40 960" />
      </svg>

      <div className="hero__stage">
        <h1 className="hero__title">
          <span className="sr-only">{hero.lines.join(" ")}</span>
          {hero.lines.map((l, i) => (
            <span key={l} className={`hero__line hero__line--${i}`}>
              <Chars text={l} />
            </span>
          ))}
        </h1>

        <div className="hero__disc">
          <div ref={tiltRef} className="hero__tilt">
            <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />
            <Image className="hero__fallback" src={hero.slice.src} alt="" fill sizes="40vw" />
          </div>
          <div className="hero__shadow" aria-hidden="true" />
        </div>

        <Lines lines={hero.left} className="hero__meta hero__meta--l t-mm" />
        <Lines lines={hero.right} className="hero__meta hero__meta--r t-mm" />

        <div className="hero__cta">
          <Lines lines={hero.cta} className="cta-label" indents={[0, 1.4, 0.7]} />
          <Btn href="#enquiry" className="hero__btn">
            {hero.button}
          </Btn>
        </div>

        {hero.cards.map((card, i) => (
          <a key={card.mark} href={card.href} className={`hero__card hero__card--${i}`} aria-label={i ? "See furniture" : "See projects"}>
            <span className="hero__card-in">
              <Image src={card.src} alt="" fill sizes="(max-width: 767px) 30vw, 15vw" />
              <span className="hero__card-mark" aria-hidden="true">
                {card.mark}
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
