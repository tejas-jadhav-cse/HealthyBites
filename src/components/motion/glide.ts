/**
 * Calls `draw` with how far `element` has come up the screen: 0 when its top is at the bottom edge,
 * 1 at the top edge, and on past that. It trails the page scroll a little, so a jerky wheel still looks
 * smooth, and rests when the page does. Does nothing for calm visitors. Returns the off switch.
 */
export function glide(element: HTMLElement, lag: number, draw: (risen: number) => void) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let goal = 0;
  let now: number | null = null;
  let frame = 0;
  let last = 0;

  const step = (time: number) => {
    const passed = Math.min(50, Math.max(0, time - last));
    last = time;
    now = now === null ? goal : now + (goal - now) * (1 - Math.exp(-passed / lag));
    if (Math.abs(goal - now) < 0.0002) now = goal;
    draw(now);
    frame = now === goal ? 0 : requestAnimationFrame(step);
  };
  const follow = () => {
    const box = element.getBoundingClientRect();
    // Out of sight: leave it as it is until it is nearly back.
    const away = box.top > window.innerHeight * 1.8 || box.bottom < -window.innerHeight * 0.8;
    if (away && now !== null) return;
    goal = 1 - box.top / window.innerHeight;
    if (frame || goal === now) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  follow();
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", follow);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", follow);
    window.removeEventListener("resize", follow);
  };
}

/** 0 to 1 with soft ends. */
export const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};
