"use client";

import { useState } from "react";
import type { Flavour, FormatSlug, Locale, SiteContent, TasteTag } from "@/content/types";
import { type Dictionary, fill } from "@/i18n";
import { flavoursIn, priceFor } from "@/lib/price";
import { Roll } from "@/components/ui/Roll";
import { Title } from "@/components/ui/Title";
import { type Bit, Garnish } from "./Garnish";
import { PlateWheel } from "./PlateWheel";
import { Tag } from "./Tag";

type Taste = keyof Dictionary["menuPage"]["tastes"];

/** Which of the board's notes each filter shows. Sauce, cheese and peri peri only appear under "All". */
const TASTES: Record<Exclude<Taste, "all">, TasteTag[]> = {
  spicy: ["spicy", "spicyCreamy", "tangySpicy", "sourTangySpicy", "mintySpicy", "tangyCrispy"],
  creamy: ["creamMild", "creamNonSpicy", "spicyCreamy"],
  tangy: ["tangy", "tangySpicy", "sourTangySpicy", "tangyCrispy"],
  minty: ["mintySpicy", "pudinaMint"],
};

/** A few small plates: one by the heading, three beside the prices, one by the extras. Keep it airy. */
const AROUND_TITLE: Bit[] = [
  { name: "coriander", at: "max-md:hidden md:left-[47%] md:top-[2%] md:w-[5.4vw]", turn: -150, drift: 50 },
];
const AROUND_PRICES: Bit[] = [
  { name: "mirchi", at: "left-[-8vw] top-[12%] w-14 md:left-[-6.6vw] md:w-[5vw]", turn: -170, drift: 110 },
  { name: "chutney", at: "right-[-8vw] top-[44%] w-14 md:right-[-6.4vw] md:w-[4.8vw]", turn: 140, drift: 80 },
  { name: "onion", at: "left-[-8vw] top-[76%] w-14 md:left-[-10.4vw] md:w-[6vw]", turn: -150, drift: 120 },
];
const AROUND_EXTRAS: Bit[] = [
  { name: "coriander", at: "right-0 top-0 w-14 md:right-[12%] md:top-[6%] md:w-[5.4vw]", turn: -170, drift: 90 },
];

/** The full price list, filtered by base and taste, with the wheel of plates in the free space on its right. */
export function PriceBoard({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const [base, setBase] = useState<FormatSlug>("chaap");
  const [taste, setTaste] = useState<Taste>("all");
  const m = t.menuPage;

  const format = content.formats.find((item) => item.slug === base) ?? content.formats[0];
  const list = flavoursIn(format, content.flavours).filter(
    (flavour) => taste === "all" || TASTES[taste].includes(flavour.tag),
  );
  const name = (flavour: Flavour) => (locale === "en" ? flavour.name : flavour.nameDeva);
  const amount = (value: number | null | undefined) => (value ? `₹${value}` : `[₹]`);

  return (
    <section data-light className="wheel-room relative isolate -mt-0.5 overflow-x-clip bg-lime px-gutter pb-section text-night">
      <PlateWheel />
      {/* Lets the pointer through to the bowls wherever there are no words or buttons. */}
      <div className="pointer-events-none relative [&_:is(h2,p,ul,fieldset)]:pointer-events-auto">
        <div className="relative">
          <Garnish bits={AROUND_TITLE} />
          <Title lines={m.title} size="big" className="relative w-fit" />

          <div className="relative mt-10 grid gap-7 md:mt-14 md:max-w-[64%]">
            <fieldset>
              <legend className="label mb-3">{m.base}</legend>
              <div className="flex flex-wrap gap-2">
                {content.formats.map(({ slug }) => (
                  <button
                    key={slug}
                    type="button"
                    aria-pressed={slug === base}
                    onClick={() => setBase(slug)}
                    className="sub chip min-h-13! bg-cream px-6! text-[1.25rem] font-normal! text-night aria-pressed:bg-night aria-pressed:text-lime"
                  >
                    <Roll>{t.formats[slug]}</Roll>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="label mb-3">{m.taste}</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(m.tastes) as Taste[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={key === taste}
                    onClick={() => setTaste(key)}
                    className="chip bg-cream text-night aria-pressed:bg-night aria-pressed:text-lime"
                  >
                    <Roll>{m.tastes[key]}</Roll>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

        </div>

        <div className="relative mt-10">
          <Garnish bits={AROUND_PRICES} long />
          <p role="status" className="relative w-fit font-bold">
            {t.formats[base]} · {fill(m.count, { count: list.length })}
          </p>
          <ul className="relative mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {list.map((flavour) => {
              const price = priceFor(format, flavour);
              return (
                <li
                  key={flavour.slug}
                  className="flex min-h-26 items-center justify-between gap-4 rounded-small bg-white px-5 py-4 text-night md:px-6"
                >
                  <span>
                    <span className="sub block text-sub3">{name(flavour)}</span>
                    <Tag tag={flavour.tag} t={t} className="mt-1.5" />
                  </span>
                  <span className="flex gap-4 text-right">
                    {format.sizes === "half-full" ? (
                      <span>
                        <span className="block text-sm">{t.common.half}</span>
                        <span className="sub text-sub3">{amount(price?.half)}</span>
                      </span>
                    ) : null}
                    <span>
                      {format.sizes === "half-full" ? <span className="block text-sm">{t.common.full}</span> : null}
                      <span className="sub text-sub3">{amount(price?.full)}</span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

        </div>

        <div className="relative mt-[clamp(3.5rem,6vw,7rem)]">
          <Garnish bits={AROUND_EXTRAS} />
          <h2 className="sub relative w-fit text-sub1">{m.extras}</h2>
          <ul className="relative mt-6 grid gap-2.5 md:grid-cols-3">
            {content.extras.map((extra) => (
              <li
                key={extra.slug}
                className="flex min-h-20 items-center justify-between gap-4 rounded-small bg-night px-5 py-4 text-lime md:px-6"
              >
                <span className="sub text-sub3">{t.extras[extra.slug]}</span>
                <span className="sub text-sub3">{amount(extra.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
