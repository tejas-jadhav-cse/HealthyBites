import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Later } from "@/components/motion/Later";
import { JsonLd } from "@/components/ui/JsonLd";
import { OrderSection } from "@/components/ui/OrderSection";
import { PageHero } from "@/components/ui/PageHero";
import { Spikes } from "@/components/ui/Shapes";
import { Sticker } from "@/components/ui/Sticker";
import { Title } from "@/components/ui/Title";
import { shots } from "@/content/shots";
import { localePath } from "@/i18n";
import { hoursSummary } from "@/lib/hours";
import { addressLine } from "@/lib/order";
import { loadPage } from "@/lib/page";
import { pageMetadata, restaurantSchema } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/outlets">): Promise<Metadata> {
  const { locale, t } = await loadPage(params);
  return pageMetadata({
    locale,
    path: "/outlets",
    title: t.meta.outletsTitle,
    description: t.meta.outletsDescription,
  });
}

export default async function OutletsPage({ params }: PageProps<"/[lang]/outlets">) {
  const { locale, t, content } = await loadPage(params);
  return (
    <>
      <JsonLd data={content.outlets.map((outlet) => restaurantSchema(outlet, content))} />
      <PageHero shot={shots.outlets} lines={t.outletsPage.lines} text={t.outletsPage.text} />
      <section className="overflow-x-clip pt-section">
        <Title lines={t.outletsPage.title} size="huge" className="px-5 text-center text-lime" />
        <ul className="mx-gutter mt-12 grid gap-5 sm:grid-cols-2 md:mt-[5vw] lg:data-[many]:grid-cols-3" data-many={content.outlets.length > 2 || undefined}>
          {content.outlets.map((outlet, i) => (
            <li key={outlet.slug} data-reveal="up" style={{ "--wait": `${i * 0.08}s`, "--spark": "var(--color-forest)" } as CSSProperties}>
              <article className="flex h-full flex-col rounded-card bg-cream p-7 text-night md:p-9">
                <h3 className="sub text-sub1">{outlet.name}</h3>
                <p className="mt-3">{addressLine(outlet, t.outletsPage.address)}</p>
                <p className="mt-2 font-bold">{hoursSummary(outlet, t) ?? `[${t.status.unknown}]`}</p>
                <div className="mt-auto pt-9 pb-2 pl-1">
                  <Sticker href={localePath(locale, `/outlets/${outlet.slug}`)} turn={i % 2 ? 4 : -4} size="small">
                    {t.outletsPage.view}
                  </Sticker>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <Spikes className="mt-[clamp(3rem,6vw,7rem)] text-cream" />
      </section>
      <Later>
        <OrderSection locale={locale} t={t} content={content} />
      </Later>
    </>
  );
}
