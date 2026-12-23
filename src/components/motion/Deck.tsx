"use client";

import useEmblaCarousel from "embla-carousel-react";
import { Children, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { rideScroll } from "./ride";

/**
 * A row of cards you can grab and throw. A card that reaches the left edge stays there, shrinks and
 * tilts while the next one slides over it, like a deck being stacked. With `ride` the row also moves
 * along as the page scrolls, round and round; it then runs on to the edge of the
 * screen, so the deck has to end at the page margin.
 */
export function Deck({
  children,
  label,
  back,
  on,
  className = "",
  slide,
  arrows = "",
  ride,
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
  /** Moves with the page scroll: how far for each pixel of page. */
  ride?: number;
}) {
  const [viewport, embla] = useEmblaCarousel({
    align: "start",
    loop: Boolean(ride),
    containScroll: false,
    skipSnaps: true,
    duration: 32,
  });
  const [ends, setEnds] = useState({ back: Boolean(ride), on: true });
  const riding = useRef<ReturnType<typeof rideScroll> | null>(null);

  const stack = useCallback(() => {
    if (!embla) return;
    const { offsetLocation, scrollSnaps, limit, options, containerRect } = embla.internalEngine();
    const nodes = embla.slideNodes();
    const at = scrollSnaps[0] - offsetLocation.get();
    // Going in a circle: how far round it is, and how much of it is on the screen.
    const round = options.loop ? limit.length : 0;
    const seen = containerRect.width - scrollSnaps[0];
    let front = 0;
    nodes.forEach((node, i) => {
      const card = node.firstElementChild as HTMLElement;
      const next = nodes[i + 1] as HTMLElement | undefined;
      const start = node.offsetLeft - nodes[0].offsetLeft;
      const step = next ? next.offsetLeft - node.offsetLeft : round ? round - start : node.offsetWidth;
      let past = at - start;
      if (round) past = ((past % round) + round) % round;
      const stacked = past > 0 && past < step && Boolean(next || round);
      const p = stacked ? past / step : 0;
      if (past >= 0 && past < step) front = i;
      const gone = round ? past >= step && round - past >= seen : Boolean(next) && past >= step;
      card.style.translate = stacked ? `${past.toFixed(2)}px 0` : "";
      card.style.scale = stacked ? (1 - 0.55 * p).toFixed(4) : "";
      card.style.rotate = stacked ? `${(-8 * p).toFixed(3)}deg` : "";
      card.style.visibility = gone ? "hidden" : "";
    });
    // In a circle the first card also has to lie above the last one.
    if (round) nodes.forEach((node, i) => (node.style.zIndex = String((i - front + nodes.length) % nodes.length)));
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    const sync = () => setEnds({ back: embla.canScrollPrev(), on: embla.canScrollNext() });
    embla.on("scroll", stack).on("reInit", stack).on("select", sync).on("reInit", sync);
    stack();
    return () => {
      embla.off("scroll", stack).off("reInit", stack).off("select", sync).off("reInit", sync);
    };
  }, [embla, stack]);

  useEffect(() => {
    if (!embla || !ride || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const running = rideScroll(embla, ride);
    riding.current = running;
    return () => {
      running.stop();
      riding.current = null;
    };
  }, [embla, ride]);

  const move = (forward: boolean) => {
    riding.current?.letGo();
    if (forward) embla?.scrollNext();
    else embla?.scrollPrev();
  };

  const arrow = `press grid size-13 place-items-center rounded-full disabled:opacity-35 ${arrows}`;
  return (
    <div className={`min-w-0 ${className}`}>
      <div
        ref={viewport}
        role="group"
        aria-label={label}
        data-ride={ride ? "" : undefined}
        className={`cursor-grab touch-pan-y touch-pinch-zoom select-none active:cursor-grabbing ${ride ? "-mr-gutter" : ""}`}
      >
        {/* The row slides over whatever stands on its left, so only the cards themselves catch the pointer. */}
        <ul className="pointer-events-none isolate flex touch-pan-y touch-pinch-zoom">
          {Children.map(children, (child, i) => (
            // Each card lies above the one before it, so a shrinking card always slides underneath.
            <li className={`relative mr-2.5 shrink-0 ${slide}`} style={{ zIndex: i }}>
              <div className={`pointer-events-auto h-full origin-[75%_50%] ${ride ? "will-change-[translate,scale,rotate]" : ""}`}>{child}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex gap-2.5">
        <button type="button" aria-label={back} disabled={!ends.back} onClick={() => move(false)} className={arrow}>
          <Arrow className="rotate-180" />
        </button>
        <button type="button" aria-label={on} disabled={!ends.on} onClick={() => move(true)} className={arrow}>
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
