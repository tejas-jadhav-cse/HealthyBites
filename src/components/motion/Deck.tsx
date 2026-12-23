"use client";

import useEmblaCarousel from "embla-carousel-react";
import { Children, type ReactNode, useCallback, useEffect, useState } from "react";

/**
 * A row of cards you can grab and throw. A card that reaches the left edge stays there, shrinks and
 * tilts while the next one slides over it, like a deck being stacked.
 */
export function Deck({
  children,
  label,
  back,
  on,
  className = "",
  slide,
  arrows = "",
}: {
  children: ReactNode;
  label: string;
  back: string;
  on: string;
  className?: string;
  /** Width classes for one card. */
  slide: string;
  /** Colour classes for the arrow buttons. */
  arrows?: string;
}) {
  const [viewport, embla] = useEmblaCarousel({ align: "start", containScroll: false, skipSnaps: true, duration: 32 });
  const [ends, setEnds] = useState({ back: false, on: true });

  const stack = useCallback(() => {
    if (!embla) return;
    const at = -embla.internalEngine().location.get();
    embla.slideNodes().forEach((node, i, nodes) => {
      const card = node.firstElementChild as HTMLElement;
      const next = nodes[i + 1] as HTMLElement | undefined;
      const step = next ? next.offsetLeft - node.offsetLeft : node.offsetWidth;
      const past = at - (node.offsetLeft - (nodes[0] as HTMLElement).offsetLeft);
      const p = next ? Math.min(1, Math.max(0, past / step)) : 0;
      card.style.translate = p > 0 ? `${past.toFixed(1)}px 0` : "";
      card.style.scale = p > 0 ? (1 - 0.55 * p).toFixed(3) : "";
      card.style.rotate = p > 0 ? `${(-8 * p).toFixed(2)}deg` : "";
      card.style.visibility = p === 1 ? "hidden" : "";
    });
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    const sync = () => setEnds({ back: embla.canScrollPrev(), on: embla.canScrollNext() });
    embla.on("scroll", stack).on("reInit", stack).on("select", sync).on("reInit", sync);
    return () => {
      embla.off("scroll", stack).off("reInit", stack).off("select", sync).off("reInit", sync);
    };
  }, [embla, stack]);

  const arrow = `press grid size-13 place-items-center rounded-full disabled:opacity-35 ${arrows}`;
  return (
    <div className={`min-w-0 ${className}`}>
      <div ref={viewport} role="group" aria-label={label} className="cursor-grab active:cursor-grabbing">
        <ul className="isolate flex touch-pan-y touch-pinch-zoom select-none">
          {Children.map(children, (child, i) => (
            // Each card lies above the one before it, so a shrinking card always slides underneath.
            <li className={`relative mr-2.5 shrink-0 ${slide}`} style={{ zIndex: i }}>
              <div className="h-full origin-[75%_50%]">{child}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex gap-2.5">
        <button type="button" aria-label={back} disabled={!ends.back} onClick={() => embla?.scrollPrev()} className={arrow}>
          <Arrow className="rotate-180" />
        </button>
        <button type="button" aria-label={on} disabled={!ends.on} onClick={() => embla?.scrollNext()} className={arrow}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-6 ${className}`} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}
