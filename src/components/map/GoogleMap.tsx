"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale, Outlet } from "@/content/types";
import { type Dictionary, fill } from "@/i18n";

/**
 * Google's own map with the shop's listing on it. Fills its parent.
 * It is a heavy guest, so it is only let in once the reader is about to reach it.
 */
export function GoogleMap({ outlet, locale, t }: { outlet: Outlet; locale: Locale; t: Dictionary }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "300px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  if (!outlet.mapEmbed) {
    return (
      <div data-placeholder className="absolute inset-0 grid place-items-center bg-forest p-6 text-center text-lime">
        <span className="label max-w-64">{fill(t.nearest.pin, { name: outlet.name })}</span>
      </div>
    );
  }

  // The embed address carries its language twice: "!1sen!2sin".
  const src = outlet.mapEmbed.replaceAll("!1sen!2s", `!1s${locale}!2s`);
  const frame = (
    <iframe
      src={src}
      title={fill(t.nearest.map, { name: outlet.name })}
      className="absolute inset-0 size-full"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
  return (
    <div ref={box} className="absolute inset-0 bg-forest">
      {near ? frame : null}
      <noscript>{frame}</noscript>
    </div>
  );
}
