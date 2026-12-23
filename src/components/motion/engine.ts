/**
 * Reveals and scroll progress. Each part of a page signs itself in once its own scripts are awake
 * (`signIn`), so nothing here ever changes markup that React is still taking over.
 */

/* ----------------------------------------------------------------- reveals */

let reveals: IntersectionObserver | null = null;

function onReveal(entries: IntersectionObserverEntry[], observer: IntersectionObserver) {
  for (const { target, isIntersecting, boundingClientRect } of entries) {
    // Anything already scrolled past counts as seen.
    if (!isIntersecting && boundingClientRect.top > 0) continue;
    const element = target as HTMLElement;
    observer.unobserve(element);
    element.dataset.in = "";
    if (element.dataset.reveal === "text") raiseLines(element);
  }
}

/** Splits a paragraph into the lines it has on this screen, lets them rise, then puts the plain text back. */
function raiseLines(element: HTMLElement) {
  if (element.childElementCount > 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const original = [...element.childNodes];
  const words = (element.textContent ?? "").split(/(\s+)/);
  const spans = words.map((word) => {
    const span = document.createElement("span");
    span.textContent = word;
    return span;
  });
  element.replaceChildren(...spans);

  const lines: string[] = [];
  let top: number | null = null;
  spans.forEach((span, i) => {
    if (!words[i].trim()) {
      if (lines.length) lines[lines.length - 1] += words[i];
      return;
    }
    if (top === null || Math.abs(span.offsetTop - top) > 4) {
      lines.push("");
      top = span.offsetTop;
    }
    lines[lines.length - 1] += words[i];
  });

  element.replaceChildren(
    ...lines.map((text, i) => {
      const line = document.createElement("span");
      line.className = "text-line";
      line.style.setProperty("--i", String(i));
      line.textContent = text;
      return line;
    }),
  );
  window.setTimeout(() => element.replaceChildren(...original), 700 + lines.length * 50);
}

/* ---------------------------------------------------------- scroll progress */

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** How far along an element is: crossing the whole screen, leaving at the top, or coming in at the bottom. */
// A box taller than the screen counts as in once its top is well up.
const PROGRESS = {
  through: (box: DOMRect, height: number) => clamp((height - box.top) / (height + box.height)),
  exit: (box: DOMRect) => clamp(-box.top / box.height),
  enter: (box: DOMRect, height: number) => clamp((height - box.top) / Math.min(box.height, height * 0.8)),
};

/** Only what is on the screen gets measured. */
const onScreen = new Set<HTMLElement>();
let movers: IntersectionObserver | null = null;
let frame = 0;

function onMove(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) onScreen.add(target as HTMLElement);
    else onScreen.delete(target as HTMLElement);
  }
  request();
}

const request = () => {
  frame ||= requestAnimationFrame(update);
};

/** Gives [data-progress] elements a --p from 0 to 1, and tells the round button what it stands on. */
function update() {
  frame = 0;
  const height = window.innerHeight;
  const float = document.querySelector<HTMLElement>(".site-float");
  const spot = float?.getBoundingClientRect();
  const y = spot ? spot.top + spot.height / 2 : 0;
  let light = false;
  for (const mover of onScreen) {
    const box = mover.getBoundingClientRect();
    if (mover.dataset.light !== undefined) light ||= box.top <= y && box.bottom >= y;
    if (!mover.dataset.progress) continue;
    const p = PROGRESS[mover.dataset.progress as keyof typeof PROGRESS](box, height);
    mover.style.setProperty("--p", p.toFixed(4));
  }
  float?.toggleAttribute("data-light", light);
}

/** Starts listening to the scroll. Returns the off switch. */
export function followScroll() {
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  return () => {
    cancelAnimationFrame(frame);
    frame = 0;
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
  };
}

/* ----------------------------------------------------------------- sign in */

/** Watches everything in `root` except parts that sign in for themselves. Returns the off switch. */
export function signIn(root: HTMLElement) {
  reveals ??= new IntersectionObserver(onReveal, { rootMargin: "0px 0px -10% 0px" });
  movers ??= new IntersectionObserver(onMove, { rootMargin: "120px 0px" });
  const own = [...root.querySelectorAll<HTMLElement>("[data-reveal], [data-progress], [data-light]")].filter(
    (element) => (element.closest("[data-signs-in]") ?? root) === root,
  );
  for (const element of own) {
    const { reveal, progress, light } = element.dataset;
    if (reveal && reveal !== "now" && element.dataset.in === undefined) reveals.observe(element);
    if (progress || light !== undefined) movers.observe(element);
  }
  return () => {
    for (const element of own) {
      reveals?.unobserve(element);
      movers?.unobserve(element);
      onScreen.delete(element);
    }
  };
}
