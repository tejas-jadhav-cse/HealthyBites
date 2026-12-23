"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { InstagramIcon } from "@/components/home/Social";
import { WhatsAppIcon } from "@/components/layout/WhatsAppButton";
import type { Locale } from "@/content/types";
import { type Dictionary, localePath } from "@/i18n";
import { instagramUrl, whatsappUrl } from "@/lib/order";
import { barePath } from "@/lib/paths";
import { holdPage } from "@/lib/scroller";
import { LangCircle } from "./LangCircle";

/**
 * Logo on the left, controls on the right. They slip out sideways while you scroll down and come back
 * when you scroll up. The menu is a lime sheet that drops from behind the ticker, under these buttons.
 */
export function Header({
  locale,
  t,
  instagram,
  whatsapp,
}: {
  locale: Locale;
  t: Dictionary;
  instagram: string | null;
  whatsapp: string | null;
}) {
  const path = usePathname();
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < 6) return;
      setAway(now > last && now > 160);
      last = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    holdPage(true);
    const rest = document.querySelectorAll<HTMLElement>("main, footer");
    for (const part of rest) part.inert = true;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      holdPage(false);
      for (const part of rest) part.inert = false;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const links = [
    ["/", t.nav.home],
    ["/our-story", t.nav.story],
    ["/menu", t.nav.menu],
    ["/outlets", t.nav.outlets],
    ["/franchise", t.nav.franchise],
  ] as const;
  const link = "slab inline-block py-[0.12em]";
  const icon = "press grid size-12 place-items-center rounded-icon bg-cream text-night hover:-rotate-8";

  return (
    <>
      <header
        data-away={(away && !open) || undefined}
        className="site-header pointer-events-none fixed inset-x-0 top-8.5 z-45 flex items-start justify-between px-2.5 pt-3 text-night md:px-[2.3vw] md:pt-4"
      >
        <Link
          href={localePath(locale)}
          onClick={close}
          className="bar-left press pointer-events-auto grid rounded-full bg-cream px-4 py-1.5 md:px-5 md:py-2"
        >
          <Logo sizes="130px" eager className="h-13 w-auto md:h-15" />
          <span className="sr-only">{t.nav.home}</span>
        </Link>
        <div className="bar-right pointer-events-auto flex items-center gap-2.5">
          <LangCircle locale={locale} t={t} />
          <div className="flex items-center rounded-full bg-lime md:p-2">
            <a
              href="#order"
              onClick={close}
              className="hidden h-13 items-center rounded-full bg-cream px-7 text-[0.9375rem] font-bold uppercase md:flex"
            >
              <span className="roll">
                <span>{t.common.order}</span>
                <span aria-hidden="true">{t.common.order}</span>
              </span>
            </a>
            <button
              ref={toggle}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t.common.closeMenu : t.common.openMenu}
              onClick={() => setOpen(!open)}
              className="flex size-14 items-center justify-center gap-3 rounded-full text-[0.9375rem] font-bold uppercase md:h-13 md:w-auto md:px-6"
            >
              <span className="burger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="hidden md:inline">{t.common.menu}</span>
            </button>
          </div>
        </div>
      </header>

      <div aria-hidden="true" data-open={open || undefined} onClick={close} className="site-veil fixed inset-0 z-35" />
      <nav
        id="site-menu"
        aria-label={t.common.menu}
        inert={!open}
        data-open={open || undefined}
        data-lenis-prevent
        className="site-panel fixed inset-x-0 top-0 z-40 max-h-dvh overflow-y-auto bg-lime px-gutter pt-34 pb-14 text-night md:pt-[8.6rem] md:pb-[3.4vw]"
      >
        <ul className="title text-[clamp(2rem,min(8.6vw,7dvh),3.25rem)]! leading-[1.25]! md:text-[clamp(2.25rem,min(3.57vw,8dvh),5rem)]!">
          {links.map(([to, name]) => (
            <li key={to}>
              <Link href={localePath(locale, to)} onClick={close} aria-current={barePath(path) === to ? "page" : undefined} className={link}>
                {name}
              </Link>
            </li>
          ))}
          <li>
            <a href="#order" onClick={close} className={link}>
              {t.nav.order}
            </a>
          </li>
        </ul>
        <ul className="mt-8 flex gap-2.5 md:absolute md:right-gutter md:bottom-[3.4vw] md:mt-0">
          {instagram ? (
            <li>
              <a href={instagramUrl(instagram)} aria-label={t.social.instagram} className={icon}>
                <InstagramIcon />
              </a>
            </li>
          ) : null}
          {whatsapp ? (
            <li>
              <a href={whatsappUrl(whatsapp)} aria-label={t.order.float} className={icon}>
                <WhatsAppIcon className="size-7" />
              </a>
            </li>
          ) : null}
        </ul>
      </nav>
    </>
  );
}
