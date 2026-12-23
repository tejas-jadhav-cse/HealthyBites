"use client";

import { useState } from "react";
import type { Outlet, SiteSettings } from "@/content/types";
import type { Dictionary } from "@/i18n";
import { type OrderChannel, orderLinks } from "@/lib/order";
import { Roll } from "./Roll";
import { Sticker } from "./Sticker";

const CHANNELS: OrderChannel[] = ["zomato", "swiggy", "whatsapp", "call"];
const TURNS = [4, -5, -3.5, 5];

/** Pick a shop, then a way to order from it. */
export function OrderPicker({
  t,
  settings,
  outlets,
  centre = false,
}: {
  t: Dictionary;
  settings: SiteSettings;
  outlets: Outlet[];
  centre?: boolean;
}) {
  const [slug, setSlug] = useState(outlets[0].slug);
  const outlet = outlets.find((item) => item.slug === slug) ?? outlets[0];
  const links = orderLinks(settings, outlet);

  return (
    <div className={centre ? "text-center" : ""}>
      {outlets.length > 1 ? (
        <fieldset>
          <legend className="sr-only">{t.order.outlet}</legend>
          <div className={`flex flex-wrap gap-2 ${centre ? "justify-center" : ""}`}>
            {outlets.map((item) => (
              <button
                key={item.slug}
                type="button"
                aria-pressed={item.slug === outlet.slug}
                onClick={() => setSlug(item.slug)}
                className="chip bg-lime text-night aria-pressed:bg-night aria-pressed:text-lime"
              >
                <Roll>{item.name}</Roll>
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}
      <ul
        className={`mt-9 flex flex-wrap gap-x-[clamp(1.75rem,2.6vw,3.5rem)] gap-y-7 max-w-[22rem] md:max-w-[clamp(24rem,32vw,40rem)] ${centre ? "mx-auto justify-center" : ""}`}
        aria-live="polite"
      >
        {CHANNELS.map((channel, i) => {
          const href = links[channel];
          return href ? (
            <li key={channel}>
              <Sticker href={href} turn={TURNS[i]} event="order_click" props={{ channel, outlet: outlet.slug }}>
                {t.order[channel]}
              </Sticker>
            </li>
          ) : null;
        })}
      </ul>
    </div>
  );
}
