import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { GoogleMap } from "@/components/map/GoogleMap";
import { JsonLd } from "@/components/ui/JsonLd";
import { OrderSection } from "@/components/ui/OrderSection";
import { PageHero } from "@/components/ui/PageHero";
import { StatusLine } from "@/components/ui/StatusLine";
import { Spikes } from "@/components/ui/Shapes";
import { Sticker } from "@/components/ui/Sticker";
import { shots } from "@/content/shots";
import { getContent } from "@/lib/cms";
import { formatTime, hoursRows, rowDays } from "@/lib/hours";
import { addressLine, directionsUrl, displayPhone } from "@/lib/order";
import { loadPage } from "@/lib/page";
import { pageMetadata, restaurantSchema } from "@/lib/seo";

/** Outlets added in the CMS after a build still get their page. */
export const dynamicParams = true;

export async function generateStaticParams() {
  const { outlets } = await getContent();
  return outlets.map(({ slug }) => ({ slug }));
}

async function load(params: PageProps<"/[lang]/outlets/[slug]">["params"]) {
  const page = await loadPage(params);
  const { slug } = await params;
  const outlet = page.content.outlets.find((item) => item.slug === slug);
  if (!outlet) notFound();
  return { ...page, outlet };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/outlets/[slug]">): Promise<Metadata> {
  const { locale, t, outlet } = await load(params);
  return pageMetadata({
    locale,
    path: `/outlets/${outlet.slug}`,
    title: `${outlet.name}, ${outlet.city}`,
    description: `${t.meta.outletsDescription}${outlet.address ? ` ${outlet.address}.` : ""}`,
  });
}

export default async function OutletPage({ params }: PageProps<"/[lang]/outlets/[slug]">) {
  const { locale, t, content, outlet } = await load(params);
  const directions = directionsUrl(outlet);
  const rows = hoursRows(outlet);
  return (
    <>
      <JsonLd data={restaurantSchema(outlet, content)} />
      <PageHero
        shot={{ ...shots.outlets, label: `Outlet photo: ${outlet.name}, shop front` }}
        lines={[outlet.name, `${outlet.city}.`]}
        sticker={{ text: t.hero.sticker, href: "#order" }}
      />
      <section className="overflow-x-clip pt-section">
        <div className="grid gap-14 px-gutter lg:grid-cols-12 lg:gap-x-6 lg:gap-y-20">
          <div className="lg:col-span-6">
            <h2 className="sub text-sub2 text-yellow">{t.outletsPage.hours}</h2>
            {rows ? (
              <dl className="mt-6 grid gap-6">
                {rows.map((row) => (
                  <div key={row.from}>
                    <dt className="label">{rowDays(row, t)}</dt>
                    <dd className="title mt-1 text-lime" style={{ "--size": "clamp(1.5rem, 3.1vw, 4rem)", "--len": 13.5 } as CSSProperties}>
                      {row.hours ? `${formatTime(row.hours.open)} – ${formatTime(row.hours.close)}` : t.status.closed}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="sub mt-5 text-sub1">[{t.status.unknown}]</p>
            )}
            {rows ? <StatusLine hours={outlet.hours} t={t} /> : null}
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className="sub text-sub2 text-yellow">{t.outletsPage.nearby}</h2>
            <address className="mt-5 text-[1.15em] not-italic">{addressLine(outlet, t.outletsPage.address)}</address>
            {outlet.confirmed ? null : <p className="mt-2 font-bold">[{t.status.unconfirmed}]</p>}
            <div className="mt-9 flex flex-wrap gap-x-9 gap-y-6">
              {directions ? (
                <Sticker href={directions} event="directions_click" props={{ outlet: outlet.slug }}>
                  {t.common.directions}
                </Sticker>
              ) : null}
              {outlet.phone ? (
                <Sticker href={`tel:${outlet.phone}`} turn={4} event="order_click" props={{ channel: "call", outlet: outlet.slug }}>
                  {displayPhone(outlet.phone)}
                </Sticker>
              ) : null}
            </div>
          </div>
        </div>
        <div data-reveal="up" className="relative mx-gutter mt-16 aspect-[4/5] overflow-hidden rounded-card sm:aspect-[2/1] md:mt-[6vw]">
          <GoogleMap outlet={outlet} locale={locale} t={t} />
        </div>
        <Spikes className="mt-[clamp(3rem,6vw,7rem)] text-cream" />
      </section>
      <OrderSection locale={locale} t={t} content={content} outlets={[outlet]} map={false} />
    </>
  );
}
