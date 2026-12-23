"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { glide, smooth } from "@/components/motion/glide";
import { Plate } from "./Plate";

/* All lengths here are in wheel radii; the radius itself is --r in globals.css. */

const DISHES = ["tandoori", "malai", "kala", "afgani", "makhani", "pudina", "masala", "kurkure"];

/** What stands around the wheel: place from its middle, width, and how far it turns back per dish. */
const SIDES = [
  { name: "chutney", x: -1.5, y: -0.42, wide: 0.26, turn: 38 },
  { name: "onion", x: -1.44, y: 0.6, wide: 0.25, turn: 52 },
  { name: "coriander", x: -0.2, y: 0.02, wide: 0.26, turn: 46 },
];

/** Width of the dish in front, and what is left of that one, two and more places away. */
const WIDE = 0.84;
const SIZES = [1, 0.62, 0.36];
/** Dishes that come past while the wheel crosses the screen once. */
const DISHES_PER_SCREEN = 5.6;
/** Where on the screen its middle is when it starts to open (1 is the bottom edge). */
const START = 1.1;
/** Time the wheel takes to catch up with the page, in milliseconds. */
const LAG = 170;

/** Size of a dish `far` places from the front: it swells and shrinks without a kink on the way. */
const sizeAt = (far: number) => {
  const from = Math.min(Math.floor(far), SIZES.length - 1);
  const to = Math.min(from + 1, SIZES.length - 1);
  return SIZES[from] + (SIZES[to] - SIZES[from]) * smooth(far - from);
};
const place = (x: number, y: number, turn: number, scale: number) =>
  `translate(calc(var(--r) * ${x.toFixed(4)}), calc(var(--r) * ${y.toFixed(4)})) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

/** Every dish, side and the rim for one moment. `at` is the dish in front; `open` runs from 0 (shut) to 1. */
function arrange(at: number, open: number) {
  const count = DISHES.length;
  const dishes = DISHES.map((_, i) => {
    // How many dishes away from the front, half the wheel either way.
    const away = ((((at - i + count / 2) % count) + count) % count) - count / 2;
    const far = Math.abs(away);
    // Evenly spread, but the neighbours make room for the big one.
    const room = 12 * (1 - Math.exp(-2.2 * far)) * (1 - far / (count / 2));
    const angle = (away * 360) / count + Math.sign(away) * room - (1 - open) * 80;
    const reach = 0.3 + 0.7 * open;
    const rad = (angle * Math.PI) / 180;
    const scale = sizeAt(far) * open;
    return { transform: place(-Math.cos(rad) * reach, -Math.sin(rad) * reach, angle, scale), zIndex: 3 - Math.min(2, Math.round(far)) };
  });
  const sides = SIDES.map(({ x, y, turn }) => place(x, y, -at * turn, open));
  return { dishes, sides, rim: `rotate(${((at * 360) / count - (1 - open) * 80).toFixed(2)}deg) scale(${open.toFixed(4)})` };
}

/** The wheel lingers on each dish before it goes on to the next. */
const linger = (at: number) => at - (0.55 * Math.sin(2 * Math.PI * at)) / (2 * Math.PI);

const REST = arrange(0, 1);
const box = (wide: number): CSSProperties => ({
  width: `calc(var(--r) * ${wide})`,
  height: `calc(var(--r) * ${wide})`,
  margin: `calc(var(--r) * ${-wide / 2})`,
});

/**
 * A wheel of dishes with its middle on the right edge of the screen, so half of it shows. It turns with
 * the page scroll; the dish that comes to the front grows. The sides stay put and turn the other way.
 */
export function PlateWheel() {
  const hub = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const middle = hub.current;
    if (!middle) return;
    const dishes = [...middle.querySelectorAll<HTMLElement>("[data-dish]")];
    const sides = [...middle.querySelectorAll<HTMLElement>("[data-side]")];
    const rim = middle.querySelector<HTMLElement>("[data-rim]");
    return glide(middle, LAG, (risen) => {
      // Nothing to see far above or below the screen, so it stops at the ends.
      const gone = Math.min(2.2, Math.max(0, risen + START - 1));
      const look = arrange(linger(gone * DISHES_PER_SCREEN), smooth(gone / 0.5));
      dishes.forEach((dish, i) => {
        dish.style.transform = look.dishes[i].transform;
        dish.style.zIndex = String(look.dishes[i].zIndex);
      });
      sides.forEach((side, i) => (side.style.transform = look.sides[i]));
      if (rim) rim.style.transform = look.rim;
    });
  }, []);

  return (
    <div ref={hub} aria-hidden="true" className="plate-wheel">
      <svg data-rim viewBox="-100 -100 200 200" style={{ ...box(2), transform: REST.rim }} fill="none">
        <circle r="99" className="stroke-forest" strokeWidth="0.8" strokeDasharray="4 3.1" />
        <circle r="38" className="fill-forest" />
        <circle r="34" className="stroke-lime" strokeWidth="0.8" strokeDasharray="3 2.6" />
      </svg>
      {SIDES.map(({ name, wide }, i) => (
        <span key={name} data-side data-toy style={{ ...box(wide), transform: REST.sides[i] }}>
          <Plate name={name} sizes="(min-width: 48rem) 9vw, 16vw" className="size-full" />
        </span>
      ))}
      {DISHES.map((name, i) => (
        <Plate key={name} name={name} data-dish sizes="(min-width: 48rem) 21vw, 38vw" style={{ ...box(WIDE), ...REST.dishes[i] }} />
      ))}
    </div>
  );
}
