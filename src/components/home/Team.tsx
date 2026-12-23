"use client";

import { type CSSProperties, useState } from "react";
import { SoundIcon } from "@/components/ui/LoopVideo";
import { Zig } from "@/components/ui/Shapes";
import { ShotView } from "@/components/ui/ShotView";
import { shots } from "@/content/shots";
import type { Dictionary } from "@/i18n";

const TURNS = ["-rotate-9 z-4", "z-3", "rotate-8 -translate-y-2.5 z-2", "-rotate-5 translate-y-2.5 z-1"];

/** Four upright videos, leaning on each other. Point at one: it grows and the rest step aside. */
export function Team({ t, names }: { t: Dictionary; names: string[] | null }) {
  const [on, setOn] = useState<number | null>(null);
  /** Next door moves half a card, the one after a quarter, the last a sixth. */
  const shift = (i: number) => (on === null || on === i ? 0 : (Math.sign(i - on) * 50) / Math.abs(i - on));

  return (
    <section className="overflow-x-clip px-gutter pb-[clamp(5rem,10vw,10rem)]">
      <h2 className="sr-only">{t.team.title}</h2>
      <ul
        className="relative mx-auto grid max-w-66 gap-16 md:max-w-none md:grid-cols-4 md:gap-0 lg:max-w-[59vw]"
        onPointerLeave={() => setOn(null)}
      >
        <Zig shape="a" origin="100% 60%" className="top-[2%] right-full w-[8.5vw] -translate-x-[-1vw] text-lime max-md:hidden" />
        <Zig shape="c" origin="100% 0" wait="0.3s" className="top-[34%] right-full w-[12.5vw] translate-x-[1vw] text-lime max-md:hidden" />
        <Zig shape="b" origin="0 60%" className="top-[-4%] left-full w-[9.5vw] text-lime max-md:hidden" />
        <Zig shape="d" origin="0 0" wait="0.3s" className="top-[34%] left-full w-[8.5vw] text-lime max-md:hidden" />
        {shots.team.map((shot, i) => (
          <li
            key={shot.label}
            data-on={on === i || undefined}
            onPointerEnter={(event) => event.pointerType === "mouse" && setOn(i)}
            onFocus={() => setOn(i)}
            onBlur={() => setOn(null)}
            className={`crew-card relative md:-mx-[2%] ${TURNS[i]}`}
          >
            <div className="crew-slide" style={{ "--shift": shift(i) } as CSSProperties}>
              <div className="relative aspect-[272/466] overflow-hidden rounded-card">
                <ShotView shot={shot} sizes="(min-width: 48rem) 20vw, 18rem" soundLabel={t.common.sound} tone={i % 2 ? "lime" : "forest"} />
                {shot.src ? null : (
                  <span
                    className={`crew-sound absolute right-4 bottom-4 grid size-12 place-items-center rounded-full ${i % 2 ? "bg-night text-lime" : "bg-lime text-night"}`}
                  >
                    <SoundIcon off />
                  </span>
                )}
              </div>
              <p className="sub mt-3 text-center text-sub3 text-yellow">{names?.[i] ?? `[${t.team.name}]`}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
