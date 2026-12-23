import type { TasteTag } from "@/content/types";
import type { Dictionary } from "@/i18n";

const SPICY = new Set<TasteTag>(["spicy", "spicyCreamy", "tangySpicy", "sourTangySpicy", "mintySpicy", "tangyCrispy"]);

/** The board's taste note. Spicy ones carry a chilli-red dot, the only red outside the logo. */
export function Tag({ tag, t, className = "" }: { tag: TasteTag; t: Dictionary; className?: string }) {
  return (
    <span className={`label inline-flex items-center gap-1.5 text-night ${className}`}>
      {SPICY.has(tag) ? <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-chilli" /> : null}
      {t.tags[tag]}
    </span>
  );
}
