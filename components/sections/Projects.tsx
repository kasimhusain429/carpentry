"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { mosaic, projects, projectsIntro, stageTile, textures } from "@/lib/content";
import { unsplashUrl } from "@/lib/unsplash-loader";
import { createQuad, loadTexture, texSize, THREE } from "../gl/quad";
import { DISPLACE, RELIEF } from "../gl/shaders";
import { DESKTOP, MOTION, gsap, registerGsap } from "../motion";
import { Chars, Lines } from "../ui";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Pixel rect of a tile on the 24-column desktop grid, as clip-path insets. */
function gridInsets(t: { col: number; span: number; top: number; h: number }) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const gap = 16;
  const margin = 16;
  const colW = (vw - margin * 2 - gap * 23) / 24;
  const left = margin + t.col * (colW + gap);
  const width = t.span * colW + (t.span - 1) * gap;
  const top = (t.top / 100) * vh;
  const height = (t.h / 100) * vh;
  return { t: top, r: vw - left - width, b: vh - top - height, l: left };
}

function Arrow({ dir }: { dir: 1 | -1 }) {
  return (
    <svg viewBox="0 0 40 16" width="34" height="14" aria-hidden="true" style={{ transform: dir < 0 ? "scaleX(-1)" : undefined }}>
      <path d="M0 8 H38 M31 1 L38 8 L31 15" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Reference "places": a mosaic of project photographs that converges while the
 * centre tile clip-grows into a full-bleed viewer. Slides change through a
 * grain-driven displacement shader. A lit end-grain relief sits behind.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const viewerCanvas = useRef<HTMLCanvasElement>(null);
  const reliefCanvas = useRef<HTMLCanvasElement>(null);
  const goRef = useRef<(dir: number) => void>(() => {});
  const swipe = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [glOk, setGlOk] = useState<boolean | null>(null);
  const n = projects.length;

  // Relief background
  useEffect(() => {
    const canvas = reliefCanvas.current;
    if (!canvas) return;
    let disposed = false;
    const mouse = new THREE.Vector2(0.5, 0.45);
    const target = { x: 0.5, y: 0.45 };
    const uniforms = {
      uTex: { value: null as THREE.Texture | null },
      uTexSize: { value: new THREE.Vector2(1, 1) },
      uStrength: { value: 9 },
      uSpot: { value: 2.2 },
      uLevel: { value: 0 },
      uBase: { value: new THREE.Vector3(0.09, 0.071, 0.055) },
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
    loadTexture(unsplashUrl(textures.grainDark, 1600, { q: 70 }), true)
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

  // Full-bleed viewer with displacement transitions
  useEffect(() => {
    const canvas = viewerCanvas.current;
    if (!canvas) return;
    let disposed = false;
    const loaded: Promise<THREE.Texture>[] = [];
    const load = (i: number) => {
      loaded[i] ??= loadTexture(unsplashUrl(projects[i].src, 2000, { q: 80 }));
      return loaded[i];
    };
    const uniforms = {
      uFrom: { value: null as THREE.Texture | null },
      uTo: { value: null as THREE.Texture | null },
      uDisp: { value: null as THREE.Texture | null },
      uSizeFrom: { value: new THREE.Vector2(1, 1) },
      uSizeTo: { value: new THREE.Vector2(1, 1) },
      uDispSize: { value: new THREE.Vector2(1, 1) },
      uProgress: { value: 0 },
      uDir: { value: 1 },
      uScale: { value: 1 },
    };
    const quad = createQuad({ canvas, fragmentShader: DISPLACE, uniforms, animate: false, maxDpr: 1.5 });
    if (!quad) {
      setGlOk(false);
      return;
    }

    Promise.all([load(0), loadTexture(unsplashUrl(textures.grainLight, 900, { q: 60 }), true)])
      .then(([first, disp]) => {
        if (disposed) return;
        uniforms.uFrom.value = first;
        uniforms.uTo.value = first;
        uniforms.uSizeFrom.value = texSize(first);
        uniforms.uSizeTo.value = texSize(first);
        uniforms.uDisp.value = disp;
        uniforms.uDispSize.value = texSize(disp);
        quad.invalidate();
        setGlOk(true);
        projects.forEach((_, i) => i && load(i).catch(() => {}));
      })
      .catch(() => setGlOk(false));

    let current = 0;
    let busy = false;
    goRef.current = (dir: number) => {
      if (busy) return;
      busy = true;
      const next = (current + dir + n) % n;
      setIndex(next);
      load(next)
        .then((tex) => {
          if (disposed) return;
          uniforms.uTo.value = tex;
          uniforms.uSizeTo.value = texSize(tex);
          uniforms.uDir.value = dir >= 0 ? 1 : -1;
          uniforms.uProgress.value = 0;
          gsap.to(uniforms.uProgress, {
            value: 1,
            duration: 1.5,
            ease: "smoothAlt",
            onUpdate: quad.invalidate,
            onComplete: () => {
              uniforms.uFrom.value = tex;
              uniforms.uSizeFrom.value = texSize(tex);
              uniforms.uProgress.value = 0;
              quad.invalidate();
              current = next;
              busy = false;
            },
          });
        })
        .catch(() => {
          current = next;
          busy = false;
        });
    };

    return () => {
      disposed = true;
      quad.dispose();
      loaded.forEach((p) => p?.then((t) => t.dispose()).catch(() => {}));
    };
  }, [n]);

  // Scroll choreography
  useEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION, desktop: DESKTOP }, (c) => {
        const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        gsap.from(".projects__t1 .ch", {
          yPercent: 70,
          rotationX: -80,
          opacity: 0,
          transformPerspective: 700,
          transformOrigin: "50% 100%",
          stagger: 0.05,
          duration: 1.6,
          scrollTrigger: { trigger: ".projects__intro", start: "top 85%" },
        });
        gsap.from(".projects__t2", {
          opacity: 0,
          yPercent: -35,
          duration: 2.2,
          ease: "smooth",
          scrollTrigger: { trigger: ".projects__intro", start: "top 80%" },
        });
        gsap.from(".projects__caption .lines__in", {
          yPercent: 115,
          stagger: 0.1,
          duration: 1.2,
          scrollTrigger: { trigger: ".projects__caption", start: "top 92%" },
        });

        if (!desktop) {
          gsap.utils.toArray<HTMLElement>(".projects__tile, .projects__stage").forEach((t) => {
            const st = { trigger: t, start: "top 90%" };
            gsap.from(t, { clipPath: "inset(18% 12% 18% 12% round 6px)", duration: 1.4, ease: "smooth", scrollTrigger: st });
            gsap.from(t.querySelectorAll("img, canvas"), { scale: 1.12, duration: 1.8, ease: "smooth", scrollTrigger: st });
          });
          return;
        }

        el.classList.add("is-anim");
        const stage = el.querySelector<HTMLElement>(".projects__stage");
        const tiles = gsap.utils.toArray<HTMLElement>(".projects__tile");
        const r0 = () => gridInsets(stageTile);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".projects__story",
            start: "top top",
            end: "+=340%",
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tiles.forEach((t) => {
          const s = Number(t.dataset.speed ?? 1);
          tl.fromTo(t, { y: () => window.innerHeight * 0.95 * s }, { y: () => -window.innerHeight * 0.72 * s, duration: 1 }, 0);
        });
        tl.fromTo(stage, { y: () => window.innerHeight * 0.92 }, { y: 0, duration: 0.42, ease: "power1.out" }, 0)
          .fromTo(
            stage,
            {
              "--it": () => `${r0().t}px`,
              "--ir": () => `${r0().r}px`,
              "--ib": () => `${r0().b}px`,
              "--il": () => `${r0().l}px`,
              "--rad": "6px",
            },
            { "--it": "0px", "--ir": "0px", "--ib": "0px", "--il": "0px", "--rad": "0px", duration: 0.3, ease: "smooth" },
            0.44,
          )
          .fromTo(".projects__media", { scale: 1.28 }, { scale: 1, duration: 0.74 }, 0)
          .to(".projects__intro", { scale: 0.88, opacity: 0.12, duration: 0.5 }, 0.12)
          .fromTo(".projects__ui", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.76)
          .to({}, { duration: 0.24 }, 0.76);

        return () => el.classList.remove("is-anim");
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const go = useCallback((dir: number) => goRef.current(dir), []);
  const current = projects[index];

  return (
    <section ref={root} className="projects" id="projects" data-header="light">
      <div className="projects__story">
        <div className="sticky-bg" aria-hidden="true">
          <canvas ref={reliefCanvas} className="projects__relief" />
        </div>

        <div className="projects__intro">
          <h2 className="projects__title">
            <span className="sr-only">{projectsIntro.title.join(" ")}</span>
            <span className="projects__t1">
              <Chars text={projectsIntro.title[0]} />
            </span>
            <span className="projects__t2" aria-hidden="true">
              {projectsIntro.title[1]}
            </span>
          </h2>
          <Lines lines={projectsIntro.caption} className="projects__caption" indents={[0, 1.2, 0.5]} />
        </div>

        <div className="projects__mosaic">
          {mosaic.map((m) => (
            <figure
              key={m.src}
              className="projects__tile"
              data-speed={m.speed}
              style={{ "--col": m.col, "--span": m.span, "--top": m.top, "--h": m.h } as Vars}
            >
              <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 30vw, 50vw" />
            </figure>
          ))}
        </div>

        <div
          className="projects__stage"
          role="region"
          aria-roledescription="carousel"
          aria-label="Project viewer"
          onPointerDown={(e) => {
            swipe.current = e.clientX;
          }}
          onPointerUp={(e) => {
            const start = swipe.current;
            swipe.current = null;
            if (start === null) return;
            const dx = e.clientX - start;
            if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          <div className="projects__media">
            <canvas ref={viewerCanvas} className="projects__gl" aria-hidden="true" />
            {glOk === false && <Image src={current.src} alt="" fill sizes="100vw" />}
          </div>
          <p className="sr-only" aria-live="polite">
            {`${current.name}, ${index + 1} of ${n}. ${current.alt}.`}
          </p>
          <div className="projects__ui">
            <p className="projects__name" aria-hidden="true">
              <Chars key={index} text={current.name} />
            </p>
            <div className="projects__nav">
              <button type="button" className="projects__arrow" aria-label="Previous project" onClick={() => go(-1)}>
                <Arrow dir={-1} />
              </button>
              <button type="button" className="projects__arrow" aria-label="Next project" onClick={() => go(1)}>
                <Arrow dir={1} />
              </button>
            </div>
            <p className="projects__count" aria-hidden="true">
              <span key={index} className="projects__count-n">
                {index + 1}
              </span>
              /{n}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
