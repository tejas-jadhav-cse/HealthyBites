import Link from "next/link";
import { GoogleMap } from "@/components/map/GoogleMap";
import { StatusLine } from "@/components/ui/StatusLine";
import { Sticker } from "@/components/ui/Sticker";
import type { Locale, SiteContent } from "@/content/types";
import { type Dictionary, fill, localePath } from "@/i18n";
import { directionsUrl } from "@/lib/order";

/** Google's map in a big rounded card, with a cream note and a sticker hanging off its corner. */
export function MapCard({ locale, t, content }: { locale: Locale; t: Dictionary; content: SiteContent }) {
  const mapped = content.outlets.find((outlet) => outlet.mapEmbed) ?? content.outlets[0];
  const directions = directionsUrl(mapped);
  return (
    <div className="rounded-card bg-lime p-2.5 text-night">
      <div className="relative aspect-square overflow-hidden rounded-[1.5rem] md:aspect-[10/9]">
        <GoogleMap outlet={mapped} locale={locale} t={t} />
      </div>
      <div className="relative mt-2.5 rounded-[1.5rem] bg-cream p-5 pr-6 pb-16 md:pr-[11.5rem] md:pb-5">
        <h2 className="sub text-sub3">{t.nearest.title}</h2>
        <p className="mt-1">{fill(t.nearest.text, { names: content.outlets.map((outlet) => outlet.name).join(", ") })}</p>
        <StatusLine hours={mapped.hours} name={mapped.name} t={t} />
        <Link href={localePath(locale, "/outlets")} className="mt-1 inline-flex min-h-11 items-center gap-2 font-bold hover:text-forest">
          {t.nearest.button} <span aria-hidden="true">→</span>
        </Link>
        {directions ? (
          <div className="absolute right-[-0.4rem] bottom-3 md:right-[-1rem] md:bottom-6">
            <Sticker href={directions} size="small" event="directions_click" props={{ outlet: mapped.slug }}>
              {t.common.directions}
            </Sticker>
          </div>
        ) : null}
      </div>
    </div>
  );
}
