"use client";

import { type CSSProperties, type PointerEvent, type ReactNode, useEffect, useRef } from "react";

/** The outline, tip and notch in turn, around a middle at 0 0. */
const OUTLINE = [
  [0, -200], [36, -138], [92, -182], [100, -112], [168, -134], [146, -68], [216, -50], [162, 0],
  [216, 50], [146, 68], [168, 134], [100, 112], [92, 182], [36, 138], [0, 200], [-36, 138],
  [-92, 182], [-100, 112], [-168, 134], [-146, 68], [-216, 50], [-162, 0], [-216, -50], [-146, -68],
  [-168, -134], [-100, -112], [-92, -182], [-36, -138],
] as const;
/** Width of the drawing and thickness of the star, in the same units. */
const WIDE = 436;
const THICK = 62;

const unit = (value: number) => `calc(var(--star) * ${(value / WIDE).toFixed(5)})`;
const mix = (colour: string, share: number, other: string) => `color-mix(in srgb, var(--color-${colour}) ${share.toFixed(0)}%, var(--color-${other}))`;
const next = (i: number) => OUTLINE[(i + 1) % OUTLINE.length];

/** One wall for every edge of the outline, so the star is closed all the way round. Light falls from the top left. */
const WALLS = OUTLINE.map(([x, y], i): CSSProperties => {
  const [toX, toY] = next(i);
  const long = Math.hypot(toX - x, toY - y);
  const angle = Math.atan2(toY - y, toX - x);
  const lit = Math.max(0, Math.sin(angle) * -0.5 + Math.cos(angle) * 0.85);
  return {
    inset: "auto",
    left: "50%",
    top: "50%",
    width: unit(long + 1.5),
    height: unit(THICK),
    marginLeft: unit(-(long + 1.5) / 2),
    marginTop: unit(-THICK / 2),
    background: lit > 0.05 ? mix("maroon", 100 - lit * 38, "yellow") : mix("maroon", 78, "night"),
    transform: `translate3d(${unit((x + toX) / 2)}, ${unit((y + toY) / 2)}, 0) rotateZ(${((angle * 180) / Math.PI).toFixed(3)}deg) rotateX(90deg)`,
  };
});

/**
 * The Google rating as a solid star. It turns with the page scroll (--p, see .coin in globals.css), leans
 * towards the mouse, and can be dragged or flicked round; it always comes to rest facing the reader.
 */
export function RatingStar({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const play = useRef<{ down: (event: PointerEvent) => void } | null>(null);

  useEffect(() => {
    const star = box.current;
    if (!star || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lean = { x: 0, y: 0, goalX: 0, goalY: 0 };
    let spin = 0;
    let speed = 0;
    let rest = 0;
    let hand: { id: number; x: number; far: number } | null = null;
    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      const near = 1 - Math.exp(-dt * 9);
      lean.x += (lean.goalX - lean.x) * near;
      lean.y += (lean.goalY - lean.y) * near;
      if (!hand) {
        speed += (-16 * (spin - rest) - 4.6 * speed) * dt;
        spin += speed * dt;
      }
      const still = !hand && Math.abs(spin - rest) < 0.05 && Math.abs(speed) < 0.5;
      if (still) {
        spin = rest = 0;
        speed = 0;
      }
      star.style.setProperty("--spin", `${spin.toFixed(2)}deg`);
      star.style.setProperty("--lean-x", `${lean.x.toFixed(2)}deg`);
      star.style.setProperty("--lean-y", `${lean.y.toFixed(2)}deg`);
      const leant = Math.hypot(lean.goalX - lean.x, lean.goalY - lean.y) < 0.02;
      frame = still && leant ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const move = (event: globalThis.PointerEvent) => {
      if (hand && event.pointerId === hand.id) {
        const moved = event.clientX - hand.x;
        hand.x = event.clientX;
        hand.far += Math.abs(moved);
        spin += moved * 0.7;
        speed = speed * 0.6 + moved * 0.7 * 60 * 0.4;
        return wake();
      }
      if (event.pointerType !== "mouse") return;
      const { left, top, width, height } = star.getBoundingClientRect();
      const x = (event.clientX - left - width / 2) / width;
      const y = (event.clientY - top - height / 2) / height;
      // It notices the mouse from a little way off.
      const close = Math.hypot(x, y) < 1.3;
      lean.goalX = close ? Math.max(-1, Math.min(1, y)) * -20 : 0;
      lean.goalY = close ? Math.max(-1, Math.min(1, x)) * 26 : 0;
      if (lean.goalX !== lean.x || lean.goalY !== lean.y) wake();
    };
    const up = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== hand?.id) return;
      // A tap gives it one full turn; a throw as many as it is worth.
      if (hand.far < 6 && event.type === "pointerup") speed = 700;
      speed = Math.max(-2600, Math.min(2600, speed));
      rest = 360 * Math.round((spin + speed * 0.35) / 360);
      hand = null;
      wake();
    };
    play.current = {
      down: (event) => {
        if (event.button !== 0 || hand) return;
        hand = { id: event.pointerId, x: event.clientX, far: 0 };
        speed = 0;
        wake();
      },
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      play.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      onPointerDown={(event) => play.current?.down(event)}
      className="rating-star cursor-grab absolute top-1/2 left-1/2 size-(--star) -translate-1/2 touch-pan-y select-none perspective-[1100px]"
    >
      <div className="coin size-full">
        {WALLS.map((style, i) => (
          <span key={i} style={style} />
        ))}
        {[0, 180].map((turn) => (
          <div key={turn} style={{ transform: `rotateY(${turn}deg) translateZ(${unit(THICK / 2)})` }} className="backface-hidden">
            <Face />
            <div className="absolute inset-0 grid content-center justify-items-center text-maroon">{children}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Every point is cut like a gem: one side in the light, one in the shade, around a round shield for the words. */
function Face() {
  return (
    <svg viewBox="-218 -218 436 436" className="absolute inset-0 size-full overflow-visible">
      <polygon points={OUTLINE.flat().join(" ")} className="fill-yellow stroke-yellow" strokeWidth="1.5" />
      {OUTLINE.map(([x, y], i) => {
        const [toX, toY] = next(i);
        const facing = Math.atan2(toY - y, toX - x);
        const lit = Math.sin(facing) * -0.5 + Math.cos(facing) * 0.85;
        const fill = lit > 0 ? mix("yellow", 100 - lit * 55, "cream") : mix("yellow", 100 + lit * 34, "maroon");
        return <polygon key={i} points={`0 0 ${x} ${y} ${toX} ${toY}`} style={{ fill, stroke: fill }} strokeWidth="0.8" />;
      })}
      <circle r="134" className="fill-yellow" />
      <circle r="125" className="stroke-maroon" fill="none" strokeWidth="2.5" strokeDasharray="8 6.03" />
    </svg>
  );
}
