import { Sticker } from "@/components/ui/Sticker";
import { Title, TitleLines } from "@/components/ui/Title";
import type { Locale, SiteContent } from "@/content/types";
import { type Dictionary, fill, localePath } from "@/i18n";
import { MapCard } from "./MapCard";

export function Intro({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const { rating } = content.settings;
  const proof = [
    fill(t.intro.rating, { value: rating ? rating.value.toFixed(1) : "[4.X]" }),
    fill(t.intro.reviews, { count: rating ? rating.count.toLocaleString("en-IN") : "[XXX]" }),
  ];
  return (
    <section className="grid gap-16 overflow-x-clip px-gutter py-section lg:grid-cols-12 lg:gap-x-6">
      <div className="lg:col-span-6">
        <Title lines={t.intro.lines} className="text-lime" />
        <p data-reveal="title" className="sub mt-6 text-sub2 text-yellow md:mt-[2vw]">
          <TitleLines lines={proof} />
        </p>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 sm:gap-8 md:mt-[2.4vw] lg:max-w-[38vw]">
          {t.intro.paragraphs.map((text) => (
            <p key={text} data-reveal="text">
              {text}
            </p>
          ))}
        </div>
        <div data-reveal="pop" className="mt-12 ml-2 md:mt-[3.6vw] md:ml-[4vw]">
          <Sticker href={localePath(locale, "/our-story")}>{t.intro.button}</Sticker>
        </div>
      </div>
      <div data-reveal="up" className="lg:col-span-5 lg:col-start-8">
        <MapCard locale={locale} t={t} content={content} />
      </div>
    </section>
  );
}
