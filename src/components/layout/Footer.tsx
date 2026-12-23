import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { InstagramIcon } from "@/components/home/Social";
import { SignsIn } from "@/components/motion/SignsIn";
import { Spikes } from "@/components/ui/Shapes";
import type { Locale, SiteContent } from "@/content/types";
import { type Dictionary, localePath } from "@/i18n";
import { instagramUrl, whatsappUrl } from "@/lib/order";
import { isLive } from "@/lib/seo";
import { WhatsAppButton, WhatsAppIcon } from "./WhatsAppButton";

/** Lime flames with the logo in them, then one thin green bar. Every page ends on cream just above. */
export function Footer({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const { instagram, fssai, whatsapp } = content.settings;
  const links = [
    ["/menu", t.nav.menu],
    ["/outlets", t.nav.outlets],
    ["/our-story", t.nav.story],
    ["/franchise", t.nav.franchise],
  ] as const;
  const icon = "press grid size-11 place-items-center rounded-icon bg-lime text-night hover:-rotate-8";

  return (
    <footer className="-mt-px">
      <SignsIn>
        <div data-light className="bg-cream text-night">
        <Spikes cut={1} className="text-lime" />
        <div className="grid justify-items-center bg-lime px-gutter pt-2 pb-10 md:-mt-[2vw] md:pb-[2.4vw]">
          <Logo sizes="(min-width: 48rem) 260px, 220px" className="relative w-[clamp(12rem,16vw,20rem)]" />
        </div>
        </div>
      </SignsIn>
      <div className="grid items-center gap-x-8 gap-y-5 bg-forest px-5 pt-5 pb-24 text-sm text-cream md:grid-cols-[1fr_auto_1fr] md:px-[1.6vw] md:py-3">
        <ul className="flex gap-2 max-md:justify-center">
          {instagram ? (
            <li>
              <a href={instagramUrl(instagram)} aria-label={t.social.instagram} className={icon}>
                <InstagramIcon />
              </a>
            </li>
          ) : null}
          {whatsapp ? (
            <li>
              <a href={whatsappUrl(whatsapp)} aria-label={t.order.float} className={icon}>
                <WhatsAppIcon className="size-6.5" />
              </a>
            </li>
          ) : null}
        </ul>
        <div className="text-center">
          <p className="font-bold">{t.footer.rights}</p>
          <ul className="flex flex-wrap justify-center gap-x-5">
            {links.map(([path, name]) => (
              <li key={path}>
                <Link href={localePath(locale, path)} className="inline-flex min-h-11 min-w-11 items-center justify-center underline-offset-4 hover:text-lime hover:underline md:min-h-8">
                  {name}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="https://www.openstreetmap.org/copyright"
                className="inline-flex min-h-11 min-w-11 items-center justify-center underline-offset-4 hover:text-lime hover:underline md:min-h-8"
              >
                {t.footer.mapCredit}
              </a>
            </li>
          </ul>
          {isLive ? null : <p className="text-lime">{t.footer.draft}</p>}
        </div>
        {/* Room on the right for the round button. */}
        <p className="flex items-center gap-3 font-bold max-md:justify-center md:justify-self-end md:pr-[6.5rem]">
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
