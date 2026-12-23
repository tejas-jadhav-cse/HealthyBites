import { Deck } from "@/components/motion/Deck";
import { Sticker } from "@/components/ui/Sticker";
import { Title } from "@/components/ui/Title";
import type { SiteContent } from "@/content/types";
import { type Dictionary, fill } from "@/i18n";

const BURST =
  "200 0 236 62 292 18 300 88 368 66 346 132 416 150 362 200 416 250 346 268 368 334 300 312 292 382 236 338 200 400 164 338 108 382 100 312 32 334 54 268 -16 250 38 200 -16 150 54 132 32 66 100 88 108 18 164 62";

/** The Google rating as a big solid badge that turns as you scroll past, then the reviews behind it. */
export function Award({ t, content }: { t: Dictionary; content: SiteContent }) {
  const { rating } = content.settings;
  const listing = content.outlets.find((outlet) => outlet.mapUrl)?.mapUrl;
  if (!rating) return null;
  const value = rating.value.toFixed(1);
  const count = rating.count.toLocaleString("en-IN");

  return (
    <section className="overflow-x-clip pb-section">
      <div data-progress="through" className="relative px-5 text-center">
        <Title lines={t.award.lines} size="award" className="text-lime" />
        <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-[clamp(8.5rem,25vw,28rem)] -translate-1/2 [perspective:1100px]">
          <div className="coin size-full">
            {/* The thickness: the same shape, stacked. */}
            {[-18, -13, -8, -3, 3, 8, 13, 18].map((z) => (
              <Burst key={z} className="text-maroon" style={{ transform: `translateZ(${z}px)` }} />
            ))}
            {[0, 180].map((turn) => (
              <div key={turn} style={{ transform: `rotateY(${turn}deg) translateZ(19px)` }} className="backface-hidden">
                <Burst className="absolute inset-0 text-yellow" />
                <div className="absolute inset-0 grid content-center justify-items-center text-maroon">
                  <span className="sub text-[clamp(3.1rem,9.4vw,10.5rem)] leading-[0.95]!">{value}</span>
                  <span className="label text-[clamp(0.5625rem,1.1vw,1.25rem)]!">{t.award.on}</span>
                  <span className="label text-[clamp(0.5625rem,1.1vw,1.25rem)]!">{fill(t.intro.reviews, { count })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p data-reveal="text" className="mx-auto mt-12 max-w-[24em] px-5 text-center text-[clamp(1.0625rem,1.4vw,1.625rem)] text-balance md:mt-[4vw]">
        {fill(t.award.text, { value, count })}
      </p>

      {content.reviews.length > 0 ? (
        <div data-reveal="up" className="mt-12 md:mt-[4.5vw]">
          <Deck
            label={t.reviews.row}
            back={t.reviews.back}
            on={t.reviews.on}
            className="px-gutter"
            slide="w-[min(78vw,20rem)] md:w-[clamp(19rem,25vw,30rem)]"
            arrows="bg-lime text-night"
            ride={0.9}
          >
            {content.reviews.map((review) => (
              <figure key={review.slug} className="flex h-full flex-col justify-between gap-8 rounded-card bg-lime p-7 text-night md:p-8">
                {/* The reviewers wrote in English, whatever the language of the page. */}
                <blockquote lang="en" className="text-[1.1em] leading-snug font-medium">
                  <p>“{review.text}”</p>
                </blockquote>
                <figcaption>
                  <span className="sub block text-sub3">{review.name}</span>
                  <span className="label mt-1.5 block">
                    {review.score ? `${review.score} · ` : ""}
                    {t.reviews.source}
                  </span>
                </figcaption>
              </figure>
            ))}
          </Deck>
          {listing ? (
            <div data-reveal="pop" className="mt-10 text-center">
              <Sticker href={listing} turn={4}>
                {t.reviews.all}
              </Sticker>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function Burst({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="-18 -2 436 404" className={className} style={style} fill="currentColor">
      <polygon points={BURST} />
    </svg>
  );
}
