import type { CSSProperties } from "react";
import { MapCard } from "@/components/home/MapCard";
import type { Locale, Outlet, SiteContent } from "@/content/types";
import { type Dictionary, localePath } from "@/i18n";
import { OrderPicker } from "./OrderPicker";
import { Spark } from "./Shapes";
import { Sticker } from "./Sticker";
import { Title, TitleLines } from "./Title";

const DARK_SPARKS = { "--spark": "var(--color-forest)" } as CSSProperties;

/** Every "order" link lands here. On cream, at the end of each page, with the map beside it. */
export function OrderSection({
  locale,
  t,
  content,
  outlets = content.outlets,
  map = true,
}: {
  locale: Locale;
  t: Dictionary;
  content: SiteContent;
  outlets?: Outlet[];
  /** Off where the page already shows one. */
  map?: boolean;
}) {
  return (
    <section id="order" data-light style={DARK_SPARKS} className="-mt-px grid gap-14 overflow-x-clip bg-cream px-gutter pt-[clamp(4rem,7vw,8rem)] pb-[clamp(4rem,6vw,7rem)] text-night lg:grid-cols-12 lg:gap-x-6">
      <div className={map ? "lg:col-span-7" : "text-center lg:col-span-12"}>
        <Title lines={t.order.lines} size="big" />
        <div data-reveal="pop" className="mt-10 md:mt-[3.4vw]">
          <OrderPicker t={t} settings={content.settings} outlets={outlets} centre={!map} />
        </div>
      </div>
      {map ? (
        <div data-reveal="up" className="lg:col-span-5 lg:col-start-8">
          <MapCard locale={locale} t={t} content={content} />
        </div>
      ) : null}
    </section>
  );
}

/** The homepage version: order on the left, your own shop on the right. */
export function OrderSplit({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const half = "relative px-5 py-4 text-center md:px-[4vw]";
  return (
    <section
      id="order"
      data-light
      style={DARK_SPARKS}
      className="-mt-px grid gap-20 overflow-x-clip bg-cream pt-[clamp(4rem,8vw,9rem)] pb-[clamp(4rem,8vw,9rem)] text-night lg:grid-cols-2 lg:gap-0"
    >
      <div className={half}>
        <Heading lines={t.order.door} side="a" />
        <div data-reveal="pop" className="mt-8 md:mt-[2.6vw]">
          <OrderPicker t={t} settings={content.settings} outlets={content.outlets} centre />
        </div>
      </div>
      <div className={`${half} lg:border-l-2 lg:border-dashed lg:border-night`}>
        <Heading lines={t.teaser.lines} side="b" />
        <p data-reveal="text" className="mx-auto mt-6 max-w-[24em] text-balance">
          {t.teaser.text}
        </p>
        <div data-reveal="pop" className="mt-10 md:mt-[3vw]">
          <Sticker href={localePath(locale, "/franchise")} turn={8}>
            {t.teaser.sticker}
          </Sticker>
        </div>
      </div>
    </section>
  );
}

function Heading({ lines, side }: { lines: string[]; side: "a" | "b" }) {
  return (
    <h2 data-reveal="title" className="sub relative mx-auto w-fit text-sub1">
      <Spark side={side} on className={side === "a" ? "" : "top-auto! bottom-[70%]! -scale-y-100"} />
      <TitleLines lines={lines} />
    </h2>
  );
}
