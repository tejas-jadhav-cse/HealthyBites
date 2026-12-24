import type { Shot } from "@/content/shots";
import { Spikes, Zig } from "./Shapes";
import { ShotView } from "./ShotView";
import { Sticker } from "./Sticker";
import { Title } from "./Title";

/** Full-screen photo or video that drifts as you leave it, with one huge headline in the middle. */
export function PageHero({
  shot,
  lines,
  text,
  sticker,
  zigs = false,
  edge,
  shade = false,
}: {
  shot: Shot;
  lines: string[];
  /** One or two short sentences under the headline. */
  text?: string;
  sticker?: { text: string; href: string };
  zigs?: boolean;
  /** Flames along the bottom, in the colour of the next section (a text-* class). */
  edge?: string;
  /** Darkens a busy photo, most of all behind the words. */
  shade?: boolean;
}) {
  return (
    <section
      data-progress="exit"
      className="hero-play relative flex min-h-svh flex-col items-center justify-center overflow-clip px-5 pt-56 pb-24 text-center text-cream md:pt-40 md:pb-14"
    >
      <div className="hero-drift absolute inset-0">
        <ShotView shot={shot} priority place={edge ? "above-edge" : "bottom"} />
        {shade && shot.src ? <div aria-hidden="true" className="hero-shade absolute inset-0" /> : null}
      </div>
      {edge ? <Spikes className={`absolute! inset-x-0 bottom-0 ${edge}`} /> : null}
      <div className="relative w-full">
        {zigs ? (
          <>
            <Zig shape="a" origin="100% 100%" className="bottom-[calc(100%-0.6vw)] left-[2%] w-[17vw] text-lime md:left-[15%] md:w-[10.8vw]" />
            <Zig shape="b" origin="0 100%" className="right-[2%] bottom-[calc(100%-1.6vw)] w-[17vw] text-lime md:right-[15.5%] md:w-[10.8vw]" />
            <Zig shape="c" origin="100% 0" wait="0.35s" className="top-[calc(100%-6vw)] left-[-3%] w-[27vw] text-lime md:top-[calc(100%-7vw)] md:left-[14.5%] md:w-[18vw]" />
            <Zig shape="d" origin="0 0" wait="0.35s" className="top-[calc(100%-7vw)] right-[-3%] w-[27vw] text-lime md:top-[calc(100%-7.5vw)] md:right-[12%] md:w-[17vw]" />
          </>
        ) : null}
        <Title as="h1" size="hero" lines={lines} now className="relative" />
        {text ? (
          <p data-reveal="text" className="relative mx-auto mt-[1.6vw] max-w-[26em] text-[clamp(1.0625rem,1.55vw,1.75rem)] leading-tight text-balance max-md:mt-5">
            {text}
          </p>
        ) : null}
        {sticker ? (
          <div data-reveal="pop" className={`relative z-10 ${text ? "mt-8 md:mt-[2.6vw]" : "-mt-[1vw] md:-mt-[2.9vw]"}`}>
            <Sticker href={sticker.href} turn={6.2} size="big">
              {sticker.text}
            </Sticker>
          </div>
        ) : null}
      </div>
    </section>
  );
}
