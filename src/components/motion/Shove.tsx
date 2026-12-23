"use client";

import { type ReactNode, useEffect, useRef } from "react";

type Body = { x: number; y: number; r: number; vx: number; vy: number };

/** How quickly a photo swings home. Critically damped: out fast, back once, no wobble. */
const PULL = 6;

/**
 * Photos inside ([data-shove]) get pushed by the speed of the mouse that hits them, tilt, and slide back.
 * Mouse only; on a touch screen they stay put.
 */
export function Shove({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bodies = new Map<HTMLElement, Body>();
    const mouse = { x: 0, y: 0, t: 0, vx: 0, vy: 0 };
    let frame = 0;
    let before = 0;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - before) / 1000);
      before = now;
      for (const [element, body] of bodies) {
        body.vx += (-2 * PULL * body.vx - PULL * PULL * body.x) * dt;
        body.vy += (-2 * PULL * body.vy - PULL * PULL * body.y) * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.r = Math.max(-16, Math.min(16, body.x / 7));
        const resting = Math.hypot(body.x, body.y) < 0.2 && Math.hypot(body.vx, body.vy) < 4;
        element.style.translate = resting ? "" : `${body.x.toFixed(1)}px ${body.y.toFixed(1)}px`;
        element.style.rotate = resting ? "" : `${body.r.toFixed(2)}deg`;
        if (resting) bodies.delete(element);
      }
      frame = bodies.size ? requestAnimationFrame(step) : 0;
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const dt = Math.max(8, event.timeStamp - mouse.t);
      if (dt < 100) {
        mouse.vx = mouse.vx * 0.5 + ((event.clientX - mouse.x) / dt) * 500;
        mouse.vy = mouse.vy * 0.5 + ((event.clientY - mouse.y) / dt) * 500;
      } else {
        mouse.vx = mouse.vy = 0;
      }
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.t = event.timeStamp;
    };

    const hit = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = (event.target as Element).closest<HTMLElement>("[data-shove]");
      if (!target || target.contains(event.relatedTarget as Node | null)) return;
      const body = bodies.get(target) ?? { x: 0, y: 0, r: 0, vx: 0, vy: 0 };
      const cap = (speed: number) => Math.max(-2600, Math.min(2600, speed * 1.2));
      body.vx += cap(mouse.vx);
      body.vy += cap(mouse.vy);
      bodies.set(target, body);
      if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    host.addEventListener("pointermove", move);
    host.addEventListener("pointerover", hit);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerover", hit);
    };
  }, []);

  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}
