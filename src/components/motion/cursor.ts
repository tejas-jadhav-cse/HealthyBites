const SVG = "http://www.w3.org/2000/svg";
/** The pointer goes this far, in pixels, between two embers. */
const EVERY = 38;
const LASTS = 620;
/** From the tip of the chilli, which points, to the end of its stem. */
const STEM = 38;

/**
 * Embers that fly off the stem of the chilli as it moves. The chilli itself is a real cursor (see "cursor"
 * in globals.css), so it is never late. Mouse only. Returns the off switch.
 */
export function chilliCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};

  // Its other faces, fetched now so the first button does not flash the plain arrow.
  for (const face of ["press", "grab", "held"]) new Image().src = `/cursors/chilli-${face}.svg`;

  let last: { x: number; y: number } | null = null;
  let gone = 0;

  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
    const { clientX: x, clientY: y } = event;
    const [dx, dy] = last ? [x - last.x, y - last.y] : [0, 0];
    last = { x, y };
    gone += Math.hypot(dx, dy);
    if (gone < EVERY) return;
    gone = 0;
    if (event.target.closest("input, textarea, select")) return;
    const light = event.target.closest("[data-light], .site-panel, .site-header") !== null;
    drop(x + STEM, y + STEM, light ? "forest" : "yellow");
  };
  const leave = () => {
    last = null;
  };

  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    window.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}

/** One ember: pops out, falls a little, turns and is gone. */
function drop(x: number, y: number, colour: string) {
  const ember = document.createElementNS(SVG, "svg");
  ember.setAttribute("class", "cursor-ember");
  ember.setAttribute("viewBox", "0 0 40 52");
  ember.setAttribute("aria-hidden", "true");
  const flame = document.createElementNS(SVG, "path");
  flame.setAttribute("d", "M20 0q3 21 20 26-17 5-20 26-3-21-20-26Q17 21 20 0Z");
  flame.style.fill = `var(--color-${colour})`;
  ember.append(flame);
  ember.style.left = `${x}px`;
  ember.style.top = `${y}px`;
  document.body.append(ember);
  const [side, turn] = [(Math.random() - 0.3) * 26, (Math.random() - 0.5) * 180];
  const size = 0.6 + Math.random() * 0.6;
  ember.animate(
    [
      { transform: `translate(-50%, -50%) scale(0)`, opacity: 1 },
      { transform: `translate(calc(-50% + ${side / 2}px), calc(-50% + 6px)) rotate(${turn / 2}deg) scale(${size})`, opacity: 1, offset: 0.3 },
      { transform: `translate(calc(-50% + ${side}px), calc(-50% + 24px)) rotate(${turn}deg) scale(0)`, opacity: 0.6 },
    ],
    { duration: LASTS, easing: "ease-out", fill: "both" },
  );
  window.setTimeout(() => ember.remove(), LASTS);
}
