import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { EventName } from "@/lib/analytics";
import { Roll } from "./Roll";
import { Spark } from "./Shapes";
import { TrackedLink } from "./TrackedLink";

/** The site's button: a tilted label that swings the other way when you point at it. */
export function Sticker({
  href,
  children,
  turn = -5.2,
  size = "",
  event,
  props,
  className = "",
}: {
  href: string;
  children: ReactNode;
  /** Resting tilt in degrees. It swings 7 degrees towards the other side. */
  turn?: number;
  size?: "" | "big" | "small";
  event?: EventName;
  props?: Record<string, string>;
  className?: string;
}) {
  const shared = {
    className: `sticker ${size ? `sticker-${size}` : ""} ${className}`,
    style: { "--turn": `${turn}deg`, "--swing": `${turn > 0 ? -7 : 7}deg` } as CSSProperties,
  };
  const inside = (
    <>
      <Spark side="a" />
      <Roll>{children}</Roll>
      <Spark side="b" />
    </>
  );
  if (event) return <TrackedLink href={href} event={event} props={props} {...shared}>{inside}</TrackedLink>;
  if (href.startsWith("/")) return <Link href={href} {...shared}>{inside}</Link>;
  return <a href={href} {...shared}>{inside}</a>;
}
