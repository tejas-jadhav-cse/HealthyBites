import type { CSSProperties } from "react";
import { longest } from "@/lib/fit";

/** A big headline. Every line rises out of its own window, one after the other. */
export function Title({
  lines,
  as: Tag = "h2",
  size = "mid",
  now = false,
  className = "",
  id,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3";
  size?: "hero" | "award" | "huge" | "big" | "mid";
  /** On the first screen: plays at once, without waiting for scripts. */
  now?: boolean;
  className?: string;
  id?: string;
}) {
  return (
    <Tag
      id={id}
      data-reveal={now ? "now" : "title"}
      className={`title title-${size} ${className}`}
      style={{ "--len": longest(lines) } as CSSProperties}
    >
      <TitleLines lines={lines} />
    </Tag>
  );
}

/** The lines on their own, for headings that are not a `Title`. */
export function TitleLines({ lines }: { lines: string[] }) {
  return lines.map((line, i) => (
    <span key={line} className="mask">
      <span className="line" style={{ "--i": i } as CSSProperties}>
        {line}
        {i < lines.length - 1 ? " " : null}
      </span>
    </span>
  ));
}
