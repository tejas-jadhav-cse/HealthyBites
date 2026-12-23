import type { Dictionary } from "@/i18n";

const REPEATS = Array.from({ length: 12 }, (_, i) => i);

/** The bar on top of every page. Tapping it goes to the order buttons; scrolling up turns it round. */
export function Ticker({ t }: { t: Dictionary }) {
  return (
    <a
      href="#order"
      // The bar is 34 px high; the invisible strip below it makes the tap target 44 px.
      className="site-ticker fixed inset-x-0 top-0 z-50 flex h-8.5 items-center overflow-x-clip bg-forest text-lime after:absolute after:inset-x-0 after:top-full after:h-2.5"
    >
      <span className="sr-only">{t.ticker}</span>
      <span aria-hidden="true" className="ticker-track flex w-max text-[0.9375rem] font-black whitespace-nowrap uppercase italic">
        {REPEATS.map((i) => (
          <span key={i} className="pr-1.5">
            {t.ticker} —
          </span>
        ))}
      </span>
    </a>
  );
}
