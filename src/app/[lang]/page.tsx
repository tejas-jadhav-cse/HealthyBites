import type { Metadata } from "next";
import { Award } from "@/components/home/Award";
import { Board } from "@/components/home/Board";
import { Intro } from "@/components/home/Intro";
import { Social } from "@/components/home/Social";
import { Team } from "@/components/home/Team";
import { Later } from "@/components/motion/Later";
import { JsonLd } from "@/components/ui/JsonLd";
import { OrderSplit } from "@/components/ui/OrderSection";
import { PageHero } from "@/components/ui/PageHero";
import { shots } from "@/content/shots";
import { loadPage } from "@/lib/page";
import { pageMetadata, restaurantSchema } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { locale, t } = await loadPage(params);
  return pageMetadata({ locale, path: "/", title: t.meta.title, description: t.meta.description });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { locale, t, content } = await loadPage(params);
  const props = { locale, t, content };

  return (
    <>
      <JsonLd data={content.outlets.map((outlet) => restaurantSchema(outlet, content))} />
      <PageHero shot={shots.hero} lines={t.hero.lines} sticker={{ text: t.hero.sticker, href: "#order" }} zigs />
      <Intro {...props} />
      <Later>
        <Award t={t} content={content} />
      </Later>
      <Later>
        <Team t={t} names={content.settings.team} />
      </Later>
      <Later>
        <Board {...props} />
      </Later>
      <Later>
        <Social t={t} content={content} />
      </Later>
      <Later>
        <OrderSplit {...props} />
      </Later>
    </>
  );
}
