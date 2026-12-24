import { Deck } from "@/components/motion/Deck";
import { Sticker } from "@/components/ui/Sticker";
import { Title } from "@/components/ui/Title";
import type { SiteContent } from "@/content/types";
import { type Dictionary, fill } from "@/i18n";
import { RatingStar } from "./RatingStar";

/** The Google rating as a big solid star that turns as you scroll past, then the reviews behind it. */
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
        <RatingStar>
          <span className="sub text-[clamp(2.75rem,8vw,9rem)] leading-[0.95]!">{value}</span>
          <span className="label text-[clamp(0.5rem,0.95vw,1.1rem)]!">{t.award.on}</span>
          <span className="label text-[clamp(0.5rem,0.95vw,1.1rem)]!">{fill(t.intro.reviews, { count })}</span>
        </RatingStar>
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
