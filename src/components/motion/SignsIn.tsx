"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { signIn } from "./engine";

/** A part of the page that starts moving once its own scripts are awake. */
export function SignsIn({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => (box.current ? signIn(box.current) : undefined), []);
  return (
    <div ref={box} data-signs-in className={className}>
      {children}
    </div>
  );
}
