import type Lenis from "lenis";

/** The smooth scroller, once it has loaded. Phones and calm visitors never get one. */
export const scroller: { lenis: Lenis | null } = { lenis: null };

/** Holds the page still while the menu is open. */
export function holdPage(hold: boolean) {
  document.documentElement.style.overflow = hold ? "clip" : "";
  if (hold) scroller.lenis?.stop();
  else scroller.lenis?.start();
}
