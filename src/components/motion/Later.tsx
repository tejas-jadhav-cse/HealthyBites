import { type ReactNode, Suspense } from "react";
import { SignsIn } from "./SignsIn";

/**
 * For everything below the first screen. The browser draws it only when the reader comes near
 * (see `.later` in globals.css), and its scripts wake up on their own instead of all at once.
 */
export function Later({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <SignsIn className="later">{children}</SignsIn>
    </Suspense>
  );
}
