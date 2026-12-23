import type { CSSProperties } from "react";
import { Shove } from "@/components/motion/Shove";
import type { Shot } from "@/content/shots";
import { Ember, Zig } from "./Shapes";
import { ShotView } from "./ShotView";

/** Left, top, width and height in hundredths of the window width; later ones lie on top. */
const PILES = {
  dark: [
    [0, 0, 17, 23],
    [16.6, 4, 15.5, 21.5],
    [9.5, 18.5, 17.5, 25],
    [66, 2, 16, 21],
    [56, 13, 17.4, 25],
    [66.4, 28, 17, 25],
    [27, 43, 17.4, 25.5],
  ],
  cream: [
    [0, 0, 19.5, 25],
    [39, 0, 19, 26],
    [62, 2, 20, 29],
    [16.6, 9, 19.7, 30],
    [45.6, 21.5, 19, 30],
    [0, 30, 19.5, 30],
    [22.5, 43, 19.5, 30],
  ],
} as const;

/** Photos thrown across the page with heat zigzags behind them. They get out of the way of the mouse. */
export function Scatter({ shots, look }: { shots: Shot[]; look: keyof typeof PILES }) {
  const spots = PILES[look];
  return (
    <Shove className={`relative mx-gutter max-md:grid max-md:grid-cols-2 max-md:gap-5 max-md:pb-12 ${look === "dark" ? "md:h-[74vw]" : "md:h-[76vw]"}`}>
      <div aria-hidden="true" className="absolute inset-0 text-lime">
        {look === "dark" ? (
          <>
            <Zig shape="f" origin="0 0" className="top-[20vw] left-[-1vw] w-[34vw] max-md:hidden" />
            <Zig shape="g" origin="100% 0" wait="0.35s" className="top-[2vw] right-[-3vw] w-[33vw] max-md:hidden" />
            <Ember className="top-[-6vw] right-[22vw] w-[2.2vw] max-md:hidden" />
            <Ember className="top-[-3vw] right-[19vw] w-[3vw] max-md:hidden" wait="0.35s" />
            <Ember className="top-[48vw] left-[3vw] w-[2.2vw] max-md:hidden" />
            <Ember className="top-[51vw] left-[5vw] w-[3vw] max-md:hidden" wait="0.35s" />
          </>
        ) : (
          <>
            <Ember className="top-[-2vw] left-[23vw] w-[3vw] max-md:hidden" />
            <Ember className="top-[3vw] right-[23.5vw] w-[3vw] max-md:hidden" wait="0.3s" />
            <Ember className="top-[17vw] right-[-4vw] w-[3vw] max-md:hidden" wait="0.4s" />
            <Ember className="top-[26vw] left-[-3vw] w-[2.6vw] max-md:hidden" />
            <Zig shape="e" origin="0 0" className="right-[2vw] bottom-[8vw] w-[15vw] text-forest max-md:hidden" />
          </>
        )}
      </div>
      {shots.map((shot, i) => {
        const [left, top, wide, high] = spots[i];
        return (
          <div
            key={shot.label}
            data-reveal="up"
            className={`max-md:aspect-[3/4] md:absolute md:top-(--y) md:left-(--x) md:h-(--h) md:w-(--w) ${i > 3 ? "max-md:hidden" : ""} ${i % 2 ? "max-md:translate-y-10!" : ""}`}
            style={{ "--x": `${left}vw`, "--y": `${top}vw`, "--w": `${wide}vw`, "--h": `${high}vw`, "--wait": `${(i % 3) * 0.08}s` } as CSSProperties}
          >
            <div data-shove className="relative size-full overflow-hidden rounded-[clamp(1.25rem,2vw,2.5rem)]">
              <ShotView shot={shot} sizes="(min-width: 48rem) 20vw, 45vw" tone={i % 3 === 1 ? "lime" : "forest"} />
            </div>
          </div>
        );
      })}
    </Shove>
  );
}
