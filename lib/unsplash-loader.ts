"use client";

/**
 * Image loader for next/image (wired via `images.loaderFile` in next.config.ts).
 * All placeholder photography is served from the Unsplash CDN, which resizes and
 * re-encodes on the fly, so Next's own optimiser is bypassed.
 */
type LoaderArgs = { src: string; width: number; quality?: number };

export default function unsplashLoader({ src, width, quality }: LoaderArgs): string {
  return unsplashUrl(src, width, { q: quality ?? 75 });
}

export function unsplashUrl(
  src: string,
  width: number,
  opts: { q?: number; h?: number; fit?: "crop" | "max" } = {},
): string {
  const base = src.startsWith("http") ? src : `https://images.unsplash.com/${src}`;
  const url = new URL(base);
  url.searchParams.set("w", String(Math.round(width)));
  url.searchParams.set("q", String(opts.q ?? 75));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", opts.fit ?? (opts.h ? "crop" : "max"));
  if (opts.h) url.searchParams.set("h", String(Math.round(opts.h)));
  return url.toString();
}
