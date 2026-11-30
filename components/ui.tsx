import type { CSSProperties, ReactNode } from "react";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Splits text into per-character spans for animation. Hidden from assistive tech. */
export function Chars({ text, className }: { text: string; className?: string }) {
  const chars = Array.from(text);
  return (
    <span className={className} aria-hidden="true">
      {chars.map((ch, i) =>
        ch === " " ? (
          <span key={i} className="ch-space">
            {" "}
          </span>
        ) : (
          <span key={i} className="ch" style={{ "--i": i, "--n": chars.length } as Vars}>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

/** Staggered multi-line text (the reference's indented editorial captions). */
export function Lines({
  lines,
  className,
  as: Tag = "p",
  indents,
}: {
  lines: readonly string[];
  className?: string;
  as?: "p" | "span" | "h2" | "h3";
  /** Left indent per line, in em. */
  indents?: readonly number[];
}) {
  return (
    <Tag className={`lines ${className ?? ""}`}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((l, i) => (
        <span
          key={l}
          className="lines__l"
          style={{ "--i": i, paddingLeft: indents?.[i] ? `${indents[i]}em` : undefined } as Vars}
          aria-hidden="true"
        >
          <span className="lines__in">{l}</span>
        </span>
      ))}
    </Tag>
  );
}

/** The reference's boxed button: label top-left, a dot bottom-right, letters roll on hover. */
export function Btn({
  href,
  children,
  className,
  type,
  variant = "light",
  disabled,
}: {
  href?: string;
  children: string;
  className?: string;
  type?: "submit" | "button";
  variant?: "light" | "dark";
  disabled?: boolean;
}) {
  const inner: ReactNode = (
    <>
      <span className="btn__label">
        <span className="sr-only">{children}</span>
        <Chars text={children} />
      </span>
      <span className="btn__dot" aria-hidden="true" />
    </>
  );
  const cls = `btn btn--${variant} ${className ?? ""}`;
  if (href) {
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type ?? "button"} className={cls} disabled={disabled}>
      {inner}
    </button>
  );
}
