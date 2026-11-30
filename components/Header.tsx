"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { brand, chapters, footer, nav } from "@/lib/content";
import { ScrollTrigger, registerGsap } from "./motion";
import { Chars } from "./ui";

type Theme = "light" | "dark";

/**
 * Fixed header (stacked logo, pill tabs, request + menu), the full-screen menu,
 * and the small chapter pill at the bottom of the screen. The header flips its
 * ink depending on the `data-header` of the section underneath it.
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const [past, setPast] = useState(false);
  const [chapter, setChapter] = useState<string>(chapters[0].label);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    registerGsap();
    const triggers: ScrollTrigger[] = [];
    document.querySelectorAll<HTMLElement>("[data-header]").forEach((sec) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: sec,
          start: "top 48px",
          end: "bottom 48px",
          refreshPriority: -10,
          onToggle: (self) => {
            if (self.isActive) setTheme((sec.dataset.header as Theme) ?? "light");
          },
        }),
      );
    });
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          refreshPriority: -10,
          onToggle: (self) => {
            if (self.isActive) setChapter(c.label);
          },
        }),
      );
    });
    triggers.push(
      ScrollTrigger.create({
        refreshPriority: -10,
        onUpdate: (self) => setPast(self.scroll() > window.innerHeight * 0.7),
      }),
    );
    const onTheme = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener("header-theme", onTheme);
    return () => {
      triggers.forEach((t) => t.kill());
      window.removeEventListener("header-theme", onTheme);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    window.__lenis?.start();
  }, []);

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    const t = window.setTimeout(() => firstLink.current?.focus(), 350);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <header className={`hdr hdr--${open ? "dark" : theme} ${past ? "is-past" : ""} ${open ? "is-open" : ""}`}>
        <div className="hdr__fade" aria-hidden="true" />
        <a className="hdr__logo" href="#top">
          <span className="hdr__logo-w hdr__logo-w--0">{brand.logo[0]}</span>
          <span className="hdr__logo-w hdr__logo-w--1">{brand.logo[1]}</span>
          <span className="hdr__logo-w hdr__logo-w--2">{brand.logo[2]}</span>
          <span className="hdr__tag">{brand.tagline}</span>
          <span className="sr-only">, back to top</span>
        </a>

        <nav className="hdr__tabs" aria-label="Primary">
          <a className="pill" href="#projects">
            <span className="sr-only">Projects</span>
            <Chars text="Projects" />
          </a>
          <span className="hdr__rule" aria-hidden="true" />
          <a className="pill" href="#furniture">
            <span className="sr-only">Furniture</span>
            <Chars text="Furniture" />
          </a>
        </nav>

        <div className="hdr__right">
          <a className="pill hdr__request" href="#enquiry" tabIndex={past ? 0 : -1} aria-hidden={!past}>
            <span className="sr-only">Start a project</span>
            <Chars text="Start a project" />
          </a>
          <button
            ref={menuBtn}
            type="button"
            className="hdr__menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => (open ? close() : setOpen(true))}
          >
            <span className="hdr__menu-lines" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="hdr__menu-label">{open ? "Close" : "Menu"}</span>
          </button>
        </div>
      </header>

      <div id="site-menu" className={`menu ${open ? "is-open" : ""}`} inert={!open} aria-label="Site menu" role="dialog" aria-modal="true">
        <div className="menu__card">
          <p className="menu__lead">
            {footer.lead.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
          <svg className="menu__orbit" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength={1} d="M-20 420 C 220 120, 640 40, 980 120 S 1240 380, 900 470 S 320 560, 140 330" />
          </svg>
          <nav className="menu__links" aria-label="Sections">
            {nav.map((l, i) => (
              <a
                key={l.href}
                ref={i === 0 ? firstLink : undefined}
                href={l.href}
                className={`menu__link menu__link--${i}`}
                style={{ "--i": i } as React.CSSProperties}
                onClick={close}
              >
                <span className="menu__plus" aria-hidden="true">
                  +
                </span>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="menu__foot">
            <a href={`mailto:${brand.email}`}>{brand.email}</a>
            <span>{brand.tagline}</span>
          </div>
        </div>
      </div>

      <div className="chapter" aria-hidden="true">
        <span key={chapter} className="chapter__label">
          {chapter}
        </span>
      </div>
    </>
  );
}
