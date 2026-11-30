"use client";

import { useEffect, useRef } from "react";

/**
 * A carpenter's chalk line: a thin trailing string that follows the pointer and
 * settles when it stops (the reference draws a similar line on a fixed canvas).
 * Pointer-only; skipped on touch screens and with reduced motion.
 */
export default function ChalkLine() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const N = 34;
    const pts = Array.from({ length: N }, () => ({ x: -100, y: -100 }));
    let mx = -100;
    let my = -100;
    let energy = 0;
    let raf = 0;
    let primed = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = () => {
      raf = 0;
      pts[0].x += (mx - pts[0].x) * 0.3;
      pts[0].y += (my - pts[0].y) * 0.3;
      for (let i = 1; i < N; i++) {
        pts[i].x += (pts[i - 1].x - pts[i].x) * 0.38;
        pts[i].y += (pts[i - 1].y - pts[i].y) * 0.38;
      }
      energy *= 0.982;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      for (let i = N - 1; i > 0; i--) {
        const a = pts[i];
        const b = pts[i - 1];
        const t = 1 - i / N;
        ctx.strokeStyle = `rgba(255,255,255,${(0.7 * t * energy).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      if (energy > 0.02) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!primed) {
        pts.forEach((p) => {
          p.x = mx;
          p.y = my;
        });
        primed = true;
      }
      energy = 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="chalk" aria-hidden="true" />;
}
