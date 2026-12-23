import type { ReactNode } from "react";

/** The words on a button: they roll away under the cursor and the same words follow (`.roll` in globals.css). */
export function Roll({ children }: { children: ReactNode }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
