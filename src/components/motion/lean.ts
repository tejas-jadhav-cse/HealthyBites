/** Time the hero takes to lean after the mouse, in milliseconds. */
const LAG = 160;

/**
 * Tells the hero (.hero-play) where the mouse is: --mx and --my run from -1 to 1, softly. Each layer in it
 * leans by its own amount (see "hero" in globals.css). Mouse only. Returns the off switch.
 */
export function leanHero() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const goal = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };
  let hero: HTMLElement | null = null;
  let frame = 0;
  let last = 0;

  const step = (now: number) => {
    const near = 1 - Math.exp(-Math.min(50, Math.max(0, now - last)) / LAG);
    last = now;
    at.x += (goal.x - at.x) * near;
    at.y += (goal.y - at.y) * near;
    const there = Math.hypot(goal.x - at.x, goal.y - at.y) < 0.001;
    if (there) Object.assign(at, goal);
    hero?.style.setProperty("--mx", at.x.toFixed(4));
    hero?.style.setProperty("--my", at.y.toFixed(4));
    frame = there ? 0 : requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    // Pages change under this listener, so look the hero up again when it is gone.
    if (!hero?.isConnected) hero = document.querySelector<HTMLElement>(".hero-play");
    if (!hero || window.scrollY > hero.offsetHeight) return;
    goal.x = (event.clientX / window.innerWidth) * 2 - 1;
    goal.y = (event.clientY / window.innerHeight) * 2 - 1;
    wake();
  };
  const leave = () => {
    goal.x = goal.y = 0;
    wake();
  };

  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}
