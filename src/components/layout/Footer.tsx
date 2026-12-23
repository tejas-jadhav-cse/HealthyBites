import Link from "next/link";
import type { CSSProperties } from "react";
import { Logo } from "@/components/brand/Logo";
import { InstagramIcon } from "@/components/home/Social";
import { Plate } from "@/components/menu/Plate";
import { Shove } from "@/components/motion/Shove";
import { SignsIn } from "@/components/motion/SignsIn";
import { Roll } from "@/components/ui/Roll";
import { StatusLine } from "@/components/ui/StatusLine";
import { TrackedLink } from "@/components/ui/TrackedLink";
import type { Locale, SiteContent } from "@/content/types";
import { type Dictionary, localePath } from "@/i18n";
import { directionsUrl, displayPhone, whatsappUrl } from "@/lib/order";
import { isLive } from "@/lib/seo";
import { SpinPlate } from "./SpinPlate";
import { WhatsAppButton, WhatsAppIcon } from "./WhatsAppButton";

/** The dishes on the spinning plate: flavours that have a cut-out in public/media/plates. */
const DISHES = ["tandoori", "malai", "pudina", "makhani", "kurkure", "afgani", "kala", "masala"];

/** Small bowls around the plate. The mouse knocks them about. */
const SIDES = [
  ["chutney", "top-[68%] -left-[9%] w-[24%] md:top-[68%] md:-left-[17%] md:w-[25%]", "11rem"],
  ["onion", "top-[72%] -right-[8%] w-[22%] md:top-[72%] md:-right-[15%] md:w-[22%]", "16rem"],
] as const;

const sink = (depth: string) => ({ "--sink": depth }) as CSSProperties;
const wait = (seconds: number) => ({ "--wait": `${seconds.toFixed(2)}s` }) as CSSProperties;

/**
 * A plain lime floor with the big links, the shops and a plate to spin,
 * then one thin green bar. Every page ends on cream just above.
 * As it scrolls in, each layer (.depth) comes up from its own depth: the further back, the further it rises.
 */
export function Footer({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const { instagram, fssai, whatsapp } = content.settings;
  const links = [
    ["/menu", t.nav.menu],
    ["/outlets", t.nav.outlets],
    ["/our-story", t.nav.story],
    ["/franchise", t.nav.franchise],
  ] as const;
  const dishes = DISHES.flatMap((slug) => {
    const flavour = content.flavours.find((item) => item.slug === slug);
    return flavour ? [{ slug, name: locale === "en" ? flavour.name : flavour.nameDeva }] : [];
  });
  const icon = "grid size-11 place-items-center rounded-icon bg-lime text-night";
  const small = "inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 hover:decoration-4";

  return (
    <footer className="-mt-px">
      <SignsIn>
        <div data-light data-progress="enter" className="relative isolate overflow-x-clip bg-lime text-night">
          <Shove className="relative grid gap-y-12 overflow-y-clip px-5 pt-14 md:grid-cols-[1fr_28vw_1fr] md:grid-rows-[auto_1fr] md:gap-x-[4vw] md:gap-y-[4.5vw] md:px-[5vw] md:pt-[4vw]">
            <div className="justify-self-center md:col-start-2 md:row-start-1">
              <Logo sizes="(min-width: 48rem) 260px, 220px" className="w-[clamp(12rem,17vw,21rem)]" />
            </div>

            <nav aria-label={t.common.menu} className="md:col-start-1 md:row-span-2 md:row-start-1 md:self-center md:pb-[3vw]">
              <ul className="title text-[clamp(2rem,9.4vw,3.25rem)]! leading-[1.25]! max-md:text-center md:text-[clamp(1.75rem,3.1vw,4.5rem)]!">
                {links.map(([path, name], i) => (
                  <li key={path} data-reveal="up" style={wait(i * 0.07)}>
                    <Link href={localePath(locale, path)} className="slab inline-block py-[0.12em]">
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <ul className="grid content-center gap-8 max-md:text-center md:col-start-3 md:row-span-2 md:row-start-1 md:justify-self-end md:gap-[2.4vw] md:pb-[3vw]">
              {content.outlets.map((outlet, i) => {
                const directions = directionsUrl(outlet);
                const page = localePath(locale, `/outlets/${outlet.slug}`);
                return (
                  <li key={outlet.slug} data-reveal="up" style={wait(0.1 + i * 0.1)}>
                    <Link href={page} className="slab sub inline-block py-[0.12em] text-sub2">
                      {outlet.name}
                    </Link>
                    {outlet.hours ? <StatusLine hours={outlet.hours} t={t} /> : null}
                    <p className="flex flex-wrap gap-x-5 max-md:justify-center">
                      {outlet.phone ? (
                        <TrackedLink href={`tel:${outlet.phone}`} event="order_click" props={{ channel: "call", outlet: outlet.slug }} className={small}>
                          {displayPhone(outlet.phone)}
                        </TrackedLink>
                      ) : null}
                      {directions ? (
                        <a href={directions} className={small}>
                          {t.common.directions}
                        </a>
                      ) : (
                        <Link href={page} className={small}>
                          {t.outletsPage.view}
                        </Link>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>

            {/* The plate rises from behind the green bar, a little over half of it. */}
            <div className="relative h-[46vw] max-md:mx-auto max-md:mt-[12vw] max-md:w-[66vw] md:col-start-2 md:row-start-2 md:h-[17vw]">
              {dishes.length ? (
                <div className="depth absolute inset-x-0 top-0" style={sink("clamp(6rem, 12vw, 14rem)")}>
                  <SpinPlate dishes={dishes} invite={t.footer.spin} action={t.footer.spinAction} />
                </div>
              ) : null}
              {SIDES.map(([name, place, depth]) => (
                <div key={name} aria-hidden="true" className={`depth absolute ${place}`} style={sink(depth)}>
                  <div data-toy>
                    <Plate name={name} loading="lazy" sizes="(min-width: 48rem) 9vw, 24vw" className="w-full" />
                  </div>
                </div>
              ))}
            </div>
          </Shove>
        </div>
      </SignsIn>

      <div className="relative grid items-center gap-x-8 gap-y-5 bg-forest px-5 pt-5 pb-24 text-sm text-cream lg:grid-cols-[1fr_auto_1fr] lg:px-[1.6vw] lg:py-3">
        <ul className="flex gap-2 max-lg:justify-center">
          {instagram ? (
            <li>
              {/* Just the logo, on the owner's wish: no link, no movement. */}
              <span role="img" aria-label="Instagram" className={icon}>
                <InstagramIcon />
              </span>
            </li>
          ) : null}
          {whatsapp ? (
            <li>
              <a href={whatsappUrl(whatsapp)} aria-label={t.order.float} className={`press hover:-rotate-8 ${icon}`}>
                <WhatsAppIcon className="size-6.5" />
              </a>
            </li>
          ) : null}
          <li>
            <a href="#top" className="chip bg-cream text-night">
              <Roll>{t.footer.top}</Roll>
            </a>
          </li>
        </ul>
        <div className="text-center">
          <p className="font-bold">{t.footer.rights}</p>
          <a
            href="https://www.openstreetmap.org/copyright"
            className="inline-flex min-h-11 items-center underline-offset-4 hover:text-lime hover:underline md:min-h-8"
          >
            {t.footer.mapCredit}
          </a>
          {isLive ? null : <p className="text-lime">{t.footer.draft}</p>}
        </div>
        {/* Room on the right for the round button. */}
        <p className="flex items-center gap-3 font-bold max-lg:justify-center lg:justify-self-end lg:pr-[6.5rem]">
          <VegMark />
          <span>
            {t.common.pureVeg} · {t.footer.fssai} {fssai ?? `[${t.order.number}]`}
          </span>
        </p>
      </div>
      <WhatsAppButton t={t} settings={content.settings} />
    </footer>
  );
}

/** The vegetarian mark: a square with a dot, in our own green. */
export function VegMark({ className = "size-7 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path className="fill-cream" d="M0 0h24v24H0z" />
      <path className="stroke-forest" strokeWidth="2.4" fill="none" d="M3 3h18v18H3z" />
      <circle className="fill-forest" cx="12" cy="12" r="5" />
    </svg>
  );
}
