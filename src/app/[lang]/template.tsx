"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, ViewTransition } from "react";
import { SignsIn } from "@/components/motion/SignsIn";

/** The old page fades into the dark, the new one comes up out of it. Header and ticker stay put. */
export default function PageChange({ children }: { children: ReactNode }) {
  return (
    <ViewTransition key={usePathname()} enter="page-in" exit="page-out" default="none">
      <SignsIn>{children}</SignsIn>
    </ViewTransition>
  );
}
