import { Shove } from "@/components/motion/Shove";
import { Ember, Spark, Spikes, Zig } from "@/components/ui/Shapes";
import { ShotView } from "@/components/ui/ShotView";
import { Title } from "@/components/ui/Title";
import { shots } from "@/content/shots";
import type { SiteContent } from "@/content/types";
import type { Dictionary } from "@/i18n";
import { instagramUrl } from "@/lib/order";

/** Which photos stand in which column. Odd columns hang high and hold two, even ones hang low and hold one. */
const COLUMNS = [[0, 6], [1], [2, 7], [3], [4, 8], [5]];

export function Social({ t, content }: { t: Dictionary; content: SiteContent }) {
  const { instagram } = content.settings;
  return (
    <section className="relative overflow-x-clip pt-section text-center">
      <Title lines={t.social.lines} size="big" className="px-5 text-lime" />
      <p data-reveal="pop" className="mt-6 flex justify-center font-bold md:mt-[2.2vw]">
        {instagram ? (
          <a href={instagramUrl(instagram)} className="group flex min-h-13 items-center gap-3 text-[1.1em]">
            <span className="press grid size-12 place-items-center rounded-icon bg-yellow text-maroon group-hover:scale-110 group-hover:-rotate-8">
              <InstagramIcon />
            </span>
            @{instagram}
            <span className="sr-only">, {t.social.instagram}</span>
          </a>
        ) : (
          `[${t.social.handle}]`
        )}
      </p>

      <Shove className="relative mx-gutter mt-14 grid grid-cols-2 gap-5 md:mt-[4.6vw] md:grid-cols-6 md:gap-[2vw]">
        <Spark side="a" on className="right-auto! bottom-full! left-[-3vw] text-yellow max-md:hidden" />
        <Ember className="top-[47%] left-[-2.4vw] z-10 w-[2.4vw] max-md:hidden" />
        <Zig shape="c" origin="50% 100%" className="top-[-1vw] left-[17%] w-[10.5vw] -rotate-90 text-lime max-md:hidden" />
        <Ember className="top-[2vw] left-[62%] w-[1.8vw] max-md:hidden" />
        <Ember className="top-[5vw] left-[64%] w-[2.6vw] max-md:hidden" wait="0.35s" />
        <Zig shape="b" origin="50% 100%" className="top-[-1vw] right-[9%] w-[6.5vw] text-lime max-md:hidden" />
        {COLUMNS.map((column, i) => (
          <ul key={column[0]} className={`grid content-start gap-5 md:gap-[2vw] ${i % 2 ? "translate-y-12 md:translate-y-[10.3vw]" : ""}`}>
            {column.map((photo, row) => (
              <li key={photo} data-reveal="up" className={row ? "max-md:hidden" : ""} style={{ "--wait": `${(i % 3) * 0.08}s` } as React.CSSProperties}>
                <div data-shove className="relative aspect-[174/267] overflow-hidden rounded-small">
                  <ShotView shot={shots.customers[photo]} sizes="(min-width: 48rem) 14vw, 45vw" tone={photo % 3 === 1 ? "lime" : "forest"} />
                </div>
              </li>
            ))}
          </ul>
        ))}
      </Shove>
      <Spikes className="z-10 mt-6 text-cream md:-mt-[4vw]" />
    </section>
  );
}

export function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}
