import Image from "next/image";
import { Tag } from "@/components/menu/Tag";
import { Deck } from "@/components/motion/Deck";
import { Sticker } from "@/components/ui/Sticker";
import { Title } from "@/components/ui/Title";
import { cutouts } from "@/content/shots";
import type { Flavour, Locale, SiteContent } from "@/content/types";
import { type Dictionary, localePath } from "@/i18n";
import { longest } from "@/lib/fit";
import { flavoursIn, priceFor } from "@/lib/price";

/** The headline stands on the edge between dark and lime; the cards hang over the lower edge. */
export function Board({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const [above, below] = t.board.lines;
  const format = content.formats[0];
  const best = content.settings.bestsellers ?? [];
  const rank = (flavour: Flavour) => (best.includes(flavour.slug) ? best.indexOf(flavour.slug) : best.length);
  const list = flavoursIn(format, content.flavours).sort((a, b) => rank(a) - rank(b));

  return (
    <section className="overflow-x-clip">
      <h2
        data-reveal="title"
        className="title title-huge text-center"
        style={{ "--len": longest(t.board.lines) } as React.CSSProperties}
      >
        <span className="block bg-night text-lime">
          <span className="mask pb-0! mb-0!">
            <span className="line">{above} </span>
          </span>
        </span>
        <span data-light className="block bg-lime pt-[0.06em] text-night">
          <span className="mask">
            <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
              {below}
            </span>
          </span>
        </span>
      </h2>

      <div className="relative -mt-px">
        {/* The lime stops short, so the cards hang into the dark. */}
        <div data-light aria-hidden="true" className="absolute inset-x-0 top-0 bottom-[9rem] bg-lime md:bottom-[13vw]" />
        <div className="relative grid grid-cols-1 gap-12 px-gutter pt-16 text-night md:pt-[8.5vw] lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <Title as="h3" size="big" lines={t.board.whole} className="md:text-[clamp(2.5rem,5vw,7.5rem)]" />
            <div data-reveal="pop" className="mt-10 ml-2 md:mt-[4.4vw] md:ml-[3.4vw]" style={{ "--spark": "var(--color-night)" } as React.CSSProperties}>
              <Sticker href={localePath(locale, "/menu")}>{t.board.button}</Sticker>
            </div>
          </div>
          <div data-reveal="up" className="lg:col-span-7">
            <Deck
              label={t.board.row}
              back={t.reviews.back}
              on={t.reviews.on}
              slide="w-[min(62vw,15rem)] md:w-[22vw] md:max-w-104"
              arrows="bg-lime text-night"
              ride={0.9}
            >
              {list.map((flavour) => {
                const price = priceFor(format, flavour);
                const cutout = cutouts[`${flavour.slug}/${format.slug}`];
                return (
                  <article
                    key={flavour.slug}
                    className="relative flex aspect-[317/594] flex-col items-center overflow-hidden rounded-card bg-white pt-8 text-center text-night md:pt-[2.6vw]"
                  >
                    <h4 className="title px-3" style={{ "--size": "clamp(1.5rem, 2.5vw, 3rem)", "--len": 1 } as React.CSSProperties}>
                      <span className="block text-forest">{locale === "en" ? flavour.name : flavour.nameDeva}</span>
                      <span className="block">{t.formats[format.slug]}</span>
                    </h4>
                    <Tag tag={flavour.tag} t={t} className="mt-3 px-4" />
                    <p className="sub mt-3 flex items-baseline gap-4 text-sub3">
                      {[
                        [t.common.half, price?.half],
                        [t.common.full, price?.full],
                      ].map(([label, value]) => (
                        <span key={label}>
                          <span className="label mr-1.5 font-body">{label}</span>
                          {value ? `₹${value}` : "[₹]"}
                        </span>
                      ))}
                    </p>
                    <div className="relative mt-4 w-full grow">
                      {cutout ? (
                        <Image src={cutout} alt="" fill sizes="22rem" className="object-contain object-bottom" draggable={false} />
                      ) : (
                        <span
                          data-placeholder
                          className="label absolute inset-x-[10%] top-0 -bottom-4 grid place-items-center rounded-t-full bg-forest px-6 text-balance text-lime"
                        >
                          Cut-out photo: {flavour.name} {format.slug}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </Deck>
          </div>
        </div>
      </div>
    </section>
  );
}
