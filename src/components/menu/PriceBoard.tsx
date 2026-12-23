"use client";

import { useState } from "react";
import type { Flavour, FormatSlug, Locale, SiteContent, TasteTag } from "@/content/types";
import { type Dictionary, fill } from "@/i18n";
import { flavoursIn, priceFor } from "@/lib/price";
import { Title } from "@/components/ui/Title";
import { Tag } from "./Tag";

type Taste = keyof Dictionary["menuPage"]["tastes"];

/** Which of the board's notes each filter shows. Sauce, cheese and peri peri only appear under "All". */
const TASTES: Record<Exclude<Taste, "all">, TasteTag[]> = {
  spicy: ["spicy", "spicyCreamy", "tangySpicy", "sourTangySpicy", "mintySpicy", "tangyCrispy"],
  creamy: ["creamMild", "creamNonSpicy", "spicyCreamy"],
  tangy: ["tangy", "tangySpicy", "sourTangySpicy", "tangyCrispy"],
  minty: ["mintySpicy", "pudinaMint"],
};

/** The full price list, filtered by base and taste. */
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
    <section data-light className="-mt-px bg-lime px-gutter pt-[clamp(2.5rem,4vw,5rem)] pb-section text-night">
      <Title lines={m.title} size="big" />

      <div className="mt-10 grid gap-7 md:mt-14">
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
                {t.formats[slug]}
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
                {m.tastes[key]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p role="status" className="mt-10 font-bold">
        {t.formats[base]} · {fill(m.count, { count: list.length })}
      </p>
      <ul className="mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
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

      <h2 className="sub mt-[clamp(3.5rem,6vw,7rem)] text-sub1">{m.extras}</h2>
      <ul className="mt-6 grid gap-2.5 md:grid-cols-3">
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
    </section>
  );
}
