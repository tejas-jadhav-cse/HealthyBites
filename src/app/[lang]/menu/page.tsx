import type { Metadata } from "next";
import { PriceBoard } from "@/components/menu/PriceBoard";
import { Later } from "@/components/motion/Later";
import { JsonLd } from "@/components/ui/JsonLd";
import { OrderSection } from "@/components/ui/OrderSection";
import { PageHero } from "@/components/ui/PageHero";
import { Scatter } from "@/components/ui/Scatter";
import { Spikes } from "@/components/ui/Shapes";
import { Title } from "@/components/ui/Title";
import { shots } from "@/content/shots";
import { loadPage } from "@/lib/page";
import { menuSchema, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/menu">): Promise<Metadata> {
  const { locale, t } = await loadPage(params);
  return pageMetadata({ locale, path: "/menu", title: t.meta.menuTitle, description: t.meta.menuDescription });
}

export default async function MenuPage({ params }: PageProps<"/[lang]/menu">) {
  const { locale, t, content } = await loadPage(params);
  return (
    <>
      <JsonLd data={menuSchema(content, t)} />
      <PageHero shot={shots.menu} lines={t.menuPage.lines} text={t.menuPage.text} edge="text-lime" shade />
      <PriceBoard locale={locale} t={t} content={content} />
      <section className="overflow-x-clip pt-section">
        <Title lines={t.menuPage.photos} size="huge" className="px-5 text-center text-lime" />
        <div className="mt-14 md:mt-[6vw]">
          <Scatter shots={shots.plates} look="dark" />
        </div>
        <Spikes className="mt-10 text-cream md:mt-0" />
      </section>
      <Later>
        <OrderSection locale={locale} t={t} content={content} />
      </Later>
    </>
  );
}
