"use client";

import { useEffect, useRef } from "react";
import { glide, smooth } from "@/components/motion/glide";
import { Plate } from "./Plate";

export type Bit = {
  name: "chutney" | "onion" | "mirchi" | "coriander";
  /** Place and width: Tailwind classes. */
  at: string;
  /** Degrees it turns while it crosses the screen; negative turns left. */
  turn: number;
  /** How far it lags behind the page over that way, in pixels. Bigger looks deeper. */
  drift: number;
};

/**
 * Small plates strewn around a block of the price board. Each pops up as it comes into view, then turns
 * and floats at its own pace. The parent has to be `relative`; what follows lies on top of them.
 * `long` is for a block that can shrink, like the filtered prices: then only the first two stay.
 */
export function Garnish({ bits, long = false }: { bits: Bit[]; long?: boolean }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = box.current;
    if (!field) return;
    const plates = [...field.children] as HTMLElement[];
    return glide(field, 140, (risen) => {
      plates.forEach((plate, i) => {
        const { turn, drift } = bits[i];
        // The way of this plate up the screen: 0 at the bottom edge, 1 at the top.
        const way = risen - plate.offsetTop / window.innerHeight;
        const grown = smooth(way / 0.22);
        plate.style.transform = `translateY(${((0.5 - way) * drift).toFixed(1)}px) rotate(${(way * turn).toFixed(2)}deg) scale(${grown.toFixed(4)})`;
      });
    });
  }, [bits]);

  return (
    <div ref={box} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${long ? "garnish-long" : ""}`}>
      {bits.map(({ name, at }) => (
        <span key={at} data-toy className={`absolute will-change-transform ${at}`}>
          <Plate name={name} sizes="(min-width: 48rem) 7vw, 15vw" className="h-auto w-full" />
        </span>
      ))}
    </div>
  );
}
