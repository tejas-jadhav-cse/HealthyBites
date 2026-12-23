"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Roll } from "@/components/ui/Roll";
import type { Locale } from "@/content/types";
import { type Dictionary, localeNames, localePath, locales, localeShort } from "@/i18n";
import { barePath } from "@/lib/paths";

/**
 * Opens on hover or tap; a lime bar slides to the language under the cursor.
 * Plain links on purpose: the language lives on <html>, so a full load is the honest switch.
 */
export function LangCircle({ locale, t }: { locale: Locale; t: Dictionary }) {
  const path = barePath(usePathname());
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const current = locales.indexOf(locale);
  const [lit, setLit] = useState(current);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div
      ref={box}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        setOpen(false);
        setLit(current);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${localeShort[locale]}, ${t.common.language}`}
        onClick={(event) => {
          // A mouse has already opened it by hovering.
          if (event.detail === 0 || !window.matchMedia("(hover: hover)").matches) setOpen(!open);
        }}
        className="press grid size-14 place-items-center rounded-full bg-cream text-base font-bold text-night"
      >
        <Roll>{localeShort[locale]}</Roll>
      </button>
      <div
        inert={!open}
        className={`absolute top-full right-0 w-38 pt-2 transition-[opacity,translate] duration-300 ease-out4 ${open ? "" : "-translate-y-2 opacity-0"}`}
      >
        <ul className="relative rounded-small bg-cream p-2 text-night">
          <li
            aria-hidden="true"
            className="absolute inset-x-2 top-2 h-11 rounded-icon bg-lime transition-transform duration-400 ease-swing"
            style={{ transform: `translateY(${lit * 100}%)` }}
          />
          {locales.map((code, i) => (
            <li key={code}>
              <a
                href={localePath(code, path)}
                hrefLang={code}
                lang={code}
                aria-current={code === locale ? "true" : undefined}
                onPointerEnter={() => setLit(i)}
                onFocus={() => setLit(i)}
                className="relative flex h-11 items-center px-4 font-bold"
              >
                {localeNames[code]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
