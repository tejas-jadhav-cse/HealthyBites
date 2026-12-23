"use client";

import { useRef, useState } from "react";
import { Plate } from "@/components/menu/Plate";
import { Roll } from "@/components/ui/Roll";
import { Spark, Zig } from "@/components/ui/Shapes";

const LASTS = 1100;

/**
 * A press spins the plate and another dish comes out of the spin, with its name on the label.
 * Behind it, the lightning from the homepage headline, which strikes again when a new dish lands.
 * The next dish is always loaded already, lying unseen under the one on show.
 */
export function SpinPlate({ dishes, invite, action }: { dishes: { slug: string; name: string }[]; invite: string; action: string }) {
  const turner = useRef<HTMLSpanElement>(null);
  const [[shown, next], setPair] = useState([0, 1 % dishes.length]);
  const [spinning, setSpinning] = useState(false);
  const [spun, setSpun] = useState(false);

  const spin = () => {
    if (spinning || dishes.length < 2) return;
    const land = () => {
      // Any dish but the one that is on show now.
      const pick = (next + 1 + Math.floor(Math.random() * (dishes.length - 1))) % dishes.length;
      setPair([next, pick]);
      setSpun(true);
      setSpinning(false);
    };
    if (!turner.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return land();
    setSpinning(true);
    const turn = turner.current.animate(
      [
        { transform: "rotate(0deg) scale(1)" },
        { transform: "rotate(400deg) scale(0.86)", offset: 0.45 },
        { transform: "rotate(720deg) scale(1)" },
      ],
      { duration: LASTS, easing: "cubic-bezier(0.45, 0.05, 0.15, 1)" },
    );
    turn.onfinish = land;
  };

  return (
    <button type="button" onClick={spin} data-spinning={spinning || undefined} className="spin-plate group relative block aspect-square w-full rounded-full">
      <span aria-hidden="true" className="spin-bolts absolute inset-0 text-forest">
        <Zig shape="a" origin="100% 100%" className="right-[84%] bottom-[84%] w-[38%]" />
        <Zig shape="b" origin="0 100%" className="bottom-[84%] left-[84%] w-[36%]" />
        <Zig shape="c" origin="100% 0" wait="0.35s" className="top-[15%] right-[96%] w-[28%] md:right-[94%] md:w-[42%]" />
        <Zig shape="d" origin="0 0" wait="0.35s" className="top-[12%] left-[96%] w-[27%] md:left-[94%] md:w-[40%]" />
      </span>
      <span ref={turner} className="spin-turn absolute inset-0">
        {[shown, next].map((dish, i) => (
          <Plate
            key={dishes[dish].slug}
            name={dishes[dish].slug}
            loading="lazy"
            sizes="(min-width: 48rem) 28vw, 66vw"
            className={`absolute inset-0 size-full transition-opacity duration-150 ${(i === 0) === spinning ? "opacity-0" : ""} ${spinning ? "delay-350" : ""}`}
          />
        ))}
      </span>
      <span className="absolute inset-x-0 top-[34%] flex justify-center">
        <span className="spin-label sticker" aria-live="polite">
          <Spark side="a" />
          <Roll>{spun ? dishes[shown].name : invite}</Roll>
          <Spark side="b" />
        </span>
      </span>
      <span className="sr-only">, {action}</span>
    </button>
  );
}
