"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scroller } from "@/lib/scroller";
import { chilliCursor } from "./cursor";
import { followScroll } from "./engine";
import { leanHero } from "./lean";
import { playWithBowls } from "./play";
import { popOnClick } from "./pop";
import { steamOnSelect } from "./steam";
import { rollOnTap } from "./tap";

declare global {
  interface Window {
    /** Set once scripts run; see the inline script in the layout. */
    hbReady?: boolean;
  }
}

/** Starts what runs on every page: scroll listener, ticker, smooth wheel, click sparks, rolling words, bowls to play with, the cursor, steam, the leaning hero. The reveals are in engine.ts. */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    window.hbReady = true;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stopTicker = calm ? undefined : steerTicker();
    const stopSmooth = calm ? undefined : smoothWheel();
    const stopFun = calm ? [] : [popOnClick(), rollOnTap(), playWithBowls(), chilliCursor(), steamOnSelect(), leanHero()];
    const stopSettling = settle();
    const stopFollowing = followScroll();
    return () => {
      stopFollowing();
      stopSettling();
      stopTicker?.();
      stopSmooth?.();
      for (const stop of stopFun) stop();
    };
  }, []);

  useEffect(() => {
    // The router has already put the new page at the top; tell the smooth scroller.
    scroller.lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [pathname]);

  return null;
}

/* ------------------------------------------------------------------ layout */

/** Jumping to a section needs true heights, so lay everything out before a jump, or after a quiet while. */
function settle() {
  const now = () => document.documentElement.classList.add("settled");
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest('a[href*="#"]')) now();
  };
  if (window.location.hash) now();
  const timer = window.setTimeout(now, 9000);
  document.addEventListener("click", onClick, { capture: true });
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("click", onClick, { capture: true });
  };
}

/* ------------------------------------------------------------------ ticker */

/** The ticker runs with the page: scroll up and it turns round. */
function steerTicker() {
  const animation = document.querySelector(".ticker-track")?.getAnimations()[0];
  if (!animation) return;
  // Far from zero, so it can run backwards for hours.
  animation.currentTime = 30_000 * 1000;
  let last = window.scrollY;
  let direction = 1;
  const turn = () => {
    const now = window.scrollY;
    if (Math.abs(now - last) < 4) return;
    const next = now > last ? 1 : -1;
    last = now;
    if (next === direction) return;
    direction = next;
    animation.updatePlaybackRate(next);
  };
  window.addEventListener("scroll", turn, { passive: true });
  return () => window.removeEventListener("scroll", turn);
}

/* ------------------------------------------------------------ smooth wheel */

/** Only for a mouse or trackpad: touch screens already scroll smoothly on their own. */
function smoothWheel() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let cancelled = false;
  const start = async () => {
    const { default: Lenis } = await import("lenis");
    if (cancelled) return;
    scroller.lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -40 } });
  };
  const timer = window.setTimeout(start, 200);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    scroller.lenis?.destroy();
    scroller.lenis = null;
  };
}
